---
title: "Building AudienceKit: One Graph for Every Scene"
seo_title: "AudienceKit Architecture: Multi-Tenant GraphQL for Community Apps | Rick Mark-Penwell"
date: "2026-12-28 09:00:00 -0800"
description: "How AudienceKit serves many branded community apps from one multi-tenant GraphQL API: audience-scoped graphs, a consumer and a staff view, realtime subscriptions, research workers and an MCP server."
tags:
  - AudienceKit
  - GraphQL
  - MCP
render_with_liquid: false
references:
  - relay-object-id
  - rfc7519
  - rfc6455
  - graphql-sse
  - mcp-spec
  - rfc9728
  - rfc8414
  - rfc7591
  - rfc7636
  - {"title": "AudienceKit developer documentation", "url": "https://developer.audiencekit.com", "type": "docs"}
  - {"title": "lwm-luminx/developer.audiencekit.com (docs source repository)", "url": "https://github.com/lwm-luminx/developer.audiencekit.com", "type": "software"}
  - {"title": "lwm-luminx/graph_query (source repository)", "url": "https://github.com/lwm-luminx/graph_query", "type": "software"}
  - {"title": "lwm-luminx/retcon (source repository)", "url": "https://github.com/lwm-luminx/retcon", "type": "software"}
---
[AudienceKit](/products/#audiencekit) ([audiencekit.com](https://audiencekit.com)) gives a community its own app, with its own name, domain and look, and the venues, events and people that make the scene real. It started as the backend for [Hot Mess](/products/#hot-mess), my guide to queer nights out, and it is now a generic, multi-tenant platform where Hot Mess is the first audience and the reference one.

This post is about how it is built: one API that serves every audience while keeping each one's identity, data and staff separate. Everything here comes from the public [developer docs](https://developer.audiencekit.com) and their [source](https://github.com/lwm-luminx/developer.audiencekit.com), which are generated from the API itself on every build, so they describe what production serves today.

![The AudienceKit developer docs home page, headed "Build for the places your people go"](/assets/images/products/audiencekit-developer.webp)

## A small data model

The whole platform rests on a handful of records:

- An **audience** is a tenant: a community with a name, a unique subdomain and a theme. Everything an app shows belongs to one.
- An audience owns **domains** (`hotmess.social`), and the API uses them to find the audience for a request. `admin.hotmess.social` serves the Hot Mess admin console because the host is `admin.` plus one of its verified domains.
- A **locale** is a city or metro area (Seattle), with an IANA time zone and a geographic envelope: the area Google frames its place in, stretched to take in any visible venues outside it, or the matching Meta metro area when one is linked.
- A **venue** holds events. It has a location, an order, and a `distanceTolerance` the API uses when it decides whether you are actually there.
- A **person** is a promoter, performer or organization, and an **event** happens at a venue with people listed on it.

That's it for the core. Chat, the door, photography, payments and push are **modules** an audience installs, and each one contributes its own fields to the schema.

## The audience is the query root

GraphQL is the main API, and it is scoped in the path:

```http
POST /v1/audience/2f0c6d1e-6a4b-4f0e-9a43-1c1d2a7e8b90/graphql
```

On that endpoint the query root *is* the audience. There is no `audience` or `audiences` field to forget a filter on: you ask for `{ name venues { list { nodes { name } } } }` and lists only ever hold that audience's records. IDs are Relay global object IDs, so `node(id:)` can fetch anything, and it returns `null` for an object that belongs to a different audience. Mutations act on the endpoint's audience, and passing a different `audienceId` is an error rather than a cross-tenant write.

Tenant management (creating audiences, subdomains and domains) lives on a separate endpoint, `/v1/tenants/graphql`, with its own schema. Its mutations don't exist on an audience endpoint, and an audience's venues and people don't exist on the tenants endpoint. Keeping them in different schemas means a bug in one can't reach the other through a field nobody remembered to guard.

Whatever belongs to the viewer is under `me`, so the root stays the audience's and per-person state (blocked users, the venues you manage, your RSVP) has one obvious home.

## Two views of one graph

Every audience has two GraphQL endpoints that serve the same graph and differ in what they can grant:

| Endpoint | Who | What it grants |
| --- | --- | --- |
| `/graphql`, the consumer view | The apps people use | A member's own records, and nothing more, whatever their role |
| `/staffql`, the staff view | The admin console and the staff apps (Velvet for venues, Backstage for performers and hosts, Focus for an audience's admins) | The full graph, with your role's grants on each field |

The interesting choice is what happens to staff-only fields in the consumer view. They aren't refused, they **don't exist**: fields no member could ever use are left out of that schema entirely. An admin who signs in to the consumer app is a member like anyone else, with no transcripts, bans or door in reach. The staff schema marks each field with the permission it needs (`@requires`), and anyone without a staff role is turned away with a `403`.

The session tokens enforce the same nesting. A session JWT's `aud` is the widest endpoint URL it is for, and each endpoint accepts its own URL and wider ones: `graphql` takes `graphql`, `staffql` and tenants tokens; `staffql` takes `staffql` and tenants tokens; tenants takes only tenants tokens. Its `iss` is the issuing instance's origin, so a production token doesn't work against another instance. `aud` decides where a token may be sent; the person's role still decides what it may do there.

## Credentials for people, servers and machines

Everything uses `Authorization: Bearer`, with one of three kinds of credential:

- **Session JWTs** for a signed-in person. Apps run the identity provider's own sign-in (Facebook, Apple, Google, Discord or GitHub; each audience chooses which, and `GET /v1/token/methods` tells the app what to draw) and exchange the result for a session. Every sign-in answers with the same JSON (token, role, endpoint, expiry), so clients never decode the JWT. Members get 90 days, staff 30, and `POST /v1/token/refresh` renews.
- **Application API keys** for a server acting as one audience's app. A key works only on its own audience's endpoint and has no current user.
- **Service tokens** for workers, bots and AI agents. They look like `akst_<prefix>_<secret>`, carry scopes, are shown once (only a digest is stored), and are exchanged for one-hour service JWTs. The API checks on every request that the token behind a JWT hasn't been revoked, so revoking one cuts off every JWT already issued from it.

An app with its own accounts doesn't have to make people sign in twice. Its backend signs a short-lived JWT, and `POST /v1/token/exchange` trades it for a session once an admin has registered the issuer, its `aud` and its JWKS. The rules are strict on purpose: asymmetric algorithms (HS256 only with a shared secret of 32 characters or more), `alg: none` never, a required `exp` no more than the issuer's maximum away, and a `jti` that is taken once, so a replayed token is refused with `reason: "replayed"`. The account is found by issuer and `sub`, never by email or name.

## Everything live is a subscription

Realtime is GraphQL too. The API mounts Action Cable at `/connection`, and the cable is only a way to carry GraphQL, with the same context as the HTTP endpoints. One WebSocket per app carries every operation: give each `execute` an `id`, and its results, updates and the final `more: false` all carry it back. Every connection costs a token check, so a socket per feature would multiply the work on each reconnect.

Each module contributes its own subscriptions, and they are left out of an audience's schema where the module isn't installed:

- `venueChat` and `localeChat` follow a room. Only people who reported a position at the venue in the last 15 minutes can join its room (or, for a locale room, in the locale and not at a venue). Joining delivers the roster, your friends first and named in full, everyone else as "First L.", and the last 100 messages.
- `door` follows a venue's door tonight: admissions and totals, rolling over at 6 AM.
- `nodeChanged` and `edgeChanged` let any screen stay fresh without polling, for any record you can see, and they carry the record as you may read it now, so the client can skip the refetch.
- `chatModeration` is the feed for a moderation provider, where people appear only as opaque handles.

A client that would rather not hold a WebSocket (a server-side moderation provider, a script) can POST the same subscription with `Accept: text/event-stream` and get the GraphQL over SSE protocol instead. Where events carry a cursor, it doubles as the SSE `id`, so reconnecting with `Last-Event-ID` replays what was missed and then sends `ChatModerationCaughtUp`. Subscriptions without a cursor (chat rooms, the door) start over with their first event, so a client never has to replay anything itself.

## Every audience looks like itself, and stays readable

Every screen is drawn from one design system. An audience changes only its **tenant layer**: its accent and spectrum colours. Surfaces, text, status colours, type, spacing and shape are locked, so every audience stays familiar and readable.

The API doesn't just store the overrides. It resolves each mode (the preset plus the overrides) and refuses a theme where a pair falls short: 4.5:1 for `on-accent` on `accent`, 4.5:1 for `accent-ink` on every surface, 3:1 for the focus ring. The error names the pair and the ratio ("light on-accent on accent has contrast 3.21:1; it needs 4.5:1"), so an admin picking a brand colour finds out right away which foreground needs to change with it. Clients apply a theme by setting `data-theme` on the root and each override as a CSS custom property. The admin console calls `GET /v1/branding` before anyone signs in, so it is skinned in the audience's colours from the first paint.

## Keeping the listings true

A nightlife guide is only as good as its listings, and most of the work of keeping them current is research. AudienceKit is built for that work to be done by machines and checked by people.

Research workers call `POST /v1/research/batch` with a service token to upsert venues and events in one transaction. Each record is matched by an `external_key` the worker chooses, so sending the same batch twice is safe, and each carries a `confidence`, its source URLs and provenance. The batch itself records which model and worker version produced it. `?dry_run=true` returns the same per-record results (`created`, `updated`, `unchanged` or `error`) without writing anything.

Larger imports arrive as a **listings file**: locales and venues, dated calendars, people, social profiles, or posters and flyers whose events are read with a vision model. Every file is checked against a published JSON Schema (draft 2020-12), and any field the importer doesn't read is an error, so a typo like `adress` is caught instead of silently dropped. Every upload runs as a dry run first, and nothing is kept until someone looks at what it would do and imports it.

Two of the MIT-licensed gems we publish alongside AudienceKit come straight out of this problem. [graph_query](https://github.com/lwm-luminx/graph_query), which the API uses, walks Active Record associations as a graph (every bar in a state is locales containing locales containing venues) in one recursive CTE, with no database extension to install. [retcon](https://github.com/lwm-luminx/retcon) is a VCS-style layer for shared records: field-level history, proposals reviewed before they apply like pull requests, and reverts that drop one bad actor's changes while keeping the good work that came after.

## Letting an assistant look

The API serves a Model Context Protocol server at `https://api.audiencekit.com/v1/mcp`, so Claude can look at an audience directly: its rooms and transcripts, its AI host's decisions and why, its venues, events and people.

It is read-only unless the connection was given the listings import scope, and even then the three write tools follow the same dry-run flow as the console, with the docs telling an assistant to import only after a person has seen the dry run and said to. People appear as their rooms show them to everyone (first name and last initial), each sender carries an opaque `sender_ref` so an assistant can follow one person through a transcript without learning who they are, and full names, emails, phone numbers, photos and locations never leave the server.

Connecting is the standard MCP authorization flow: a `401` with `WWW-Authenticate` pointing at protected resource metadata (RFC 9728), authorization server metadata (RFC 8414), dynamic client registration (RFC 7591) and PKCE with `S256` (RFC 7636). On claude.ai you add a custom connector with the URL, sign in to the admin console, pick the audience and approve; the console mints a service token for that connection, and the client only ever holds a one-hour access token and a refresh token. Revoking the token disconnects it.

## No codegen, and a check for that

None of the AudienceKit clients use GraphQL codegen. The apps and SDKs keep their operations as string literals, which means the API only sees them at runtime, and a renamed field would fail in a user's hands. So the docs site publishes `check.mjs`, a validator that reads those literals out of Kotlin, Swift, TypeScript, JavaScript and Ruby source (constants spliced in, including Swift `\(Self.fields)` and Kotlin `$FIELDS`), validates each one against the schema dump of the endpoint it is sent to, and fails on anything the API would refuse and on every use of a `@deprecated` field. It runs as one CI step:

```
Sources/Feed.swift:41: Cannot query field "coverUrl" on type "Venue". Did you mean "bannerUrl"?
Sources/Event.swift:12: The field Event.viewerRsvp is deprecated. Use rsvp { mine }.
```

The other half of that loop is on the server: the MCP server's `graphql_deprecations` tool lists every deprecated field and which clients still send it, and every SDK sends the API contract it speaks in an `X-AudienceKit-API-Version` header, so old builds can be told to update instead of breaking.

## SDKs and environments

There are clients for Swift, Kotlin, Node, Python, PHP, Rust and Ruby. They sign people in, keep the session in the platform keychain, send the version header, and handle modules an audience doesn't have. The Swift SDK's `AudienceCable` does the reconnect and resubscribe dance for the iOS apps. The SDKs are source-available under the AudienceKit SDK License, so you can read and audit exactly what they send; the general-purpose libraries (graph_query, retcon, diverse_shuffle and velvet-align) are MIT.

Production is `api.audiencekit.com`, and `api.next.audiencekit.com` runs the upcoming release against the same data, which makes it a preview, not a sandbox. The published schemas for both are on the docs site, with a manifest saying which API build each came from.

## Try it

The [quickstart](https://developer.audiencekit.com/quickstart/) goes from nothing to a GraphQL request against Hot Mess in a few steps: `GET /v1/branding?host=hotmess.admin.audiencekit.com` needs no credential and returns the audience's id, sign-in methods and theme. From there, [core concepts](https://developer.audiencekit.com/start/concepts/), [realtime](https://developer.audiencekit.com/api/realtime/) and the [MCP server](https://developer.audiencekit.com/api/mcp/) pages go deeper than this post does, and [audiencekit.com](https://audiencekit.com) is the place to start if you have a scene that needs its own app.
