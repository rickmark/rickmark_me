---
title: "Hot Mess: Building a Community App on AudienceKit"
seo_title: "Hot Mess: iOS, Android and Astro Web Apps on One AudienceKit Backend | Rick Mark-Penwell"
date: "2026-12-25 09:00:00 -0700"
description: "How Hot Mess, a queer nightlife app, runs on iPhone, Mac, Android and the web from one AudienceKit backend: shared contracts, Pings, App Clip links, cover passes and offline tests."
tags:
  - working draft
  - Hot Mess
  - AudienceKit
  - SwiftUI
render_with_liquid: false
references:
  - rfc2104
  - rfc6238
  - {"title": "Associating your App Clip with your website (Apple Developer documentation)", "url": "https://developer.apple.com/documentation/appclip/associating-your-app-clip-with-your-website", "type": "docs"}
  - {"title": "Sharing data between your App Clip and your full app (Apple Developer documentation)", "url": "https://developer.apple.com/documentation/appclip/sharing-data-between-your-app-clip-and-your-full-app", "type": "docs"}
  - {"title": "Building AudienceKit: One Graph for Every Scene", "url": "https://rickmark.me/blog/building-audiencekit/", "type": "post"}
---
[Hot Mess](/products/#hot-mess) ([hotmess.social](https://hotmess.social)) shows you the venues, events and DJs of your queer nightlife scene, and which of your friends are already out. It first went live on the web in September 2014, reached the App Store as 1.0 in May 2017, and was rebuilt from the ground up as Hot Mess 2 in October 2026, on the App Store and Google Play. Hot Mess 3 followed on December 14 with trips, cruises, friends and the first Hot Mess for Mac.

[Building AudienceKit](/blog/building-audiencekit/) covered the platform underneath: one multi-tenant GraphQL API where Hot Mess is the first audience. This is the other side of that line. It is about the apps people actually hold: an iPhone and iPad app, a native Mac app, an Android app and a web app, all talking to the same backend and none of them owning any data of their own.

![The hotmess.social home page in dark mode, headed "Where your people are tonight."](/assets/images/products/hotmess-site.webp)

## Four clients, one audience

| Client | Built with | Notes |
| --- | --- | --- |
| iPhone and iPad | SwiftUI, Swift 6 with complete strict-concurrency checking, iOS 18 | Home Screen widgets and an App Clip ship with it |
| Mac | SwiftUI on AppKit, a native target | Same bundle ID and App Store record as iOS |
| Android | Jetpack Compose on the AudienceKit Kotlin SDK | Matches the iOS app |
| Web | Astro on Cloudflare Workers, with React for the app | Public venue and event pages, plus a signed-in web app at `/app/` |

Every one of them is an AudienceKit client first. Sign-in, the session, GraphQL, the realtime cable and branding come from the SDK for that language (Swift, Kotlin and Node), so the apps carry Hot Mess's screens and decisions and very little plumbing. When the API changes shape, it changes in one SDK release, not in four hand-written network layers.

The Mac app is native rather than Mac Catalyst for a reason that isn't about taste. An App Store record holds one macOS app, so a Catalyst build of the iPhone app on the same bundle ID would replace the native one, and bring along entitlements (camera, contacts, Apple Pay) the Mac app never asks for. Catalyst is switched off in the iOS target so that can't happen by accident.

## Rewriting a 2017 app

The original iOS app was Swift 3 and 4 with storyboards, `UITableViewController` subclasses and callback-based networking. Hot Mess 2 kept the name and the idea and very little of the code.

The new shape is deliberately boring. One `AppModel` is the composition root: it builds the configuration, the AudienceKit client, the session store and the location provider once, and hands them down the view tree. Each screen owns a small `@Observable`, `@MainActor` view model that exposes a single `LoadState` value, so loading, empty and failure look and behave the same on every screen. Services are actors or main-actor types, and there are no shared mutable singletons behind the UI. Android follows the same pattern with its own `LoadState`, which keeps the two apps easy to compare line by line.

A few rules apply on every client:

- **Errors are told apart by code, never by message.** `UNAUTHENTICATED`, `NOT_FOUND` and `INVALID` (with the fields at fault) come from the error's `extensions.code`, so a reworded server message can't change what the app does.
- **Nobody decodes the token.** Sign-in keeps what the API answers (user, audience, role, endpoint) and treats the token itself as opaque.
- **A session ends once.** When the API says the session is over (a `401`, or a realtime socket closed as `unauthorized`), the SDK drops the credential and the app returns to sign-in once, saying "Please sign in again". A `403` or a dropped connection doesn't sign anyone out.
- **The server says how old is too old.** Before sign-in, every app reads `GET /v1/status`, which names the oldest version the API still serves, and asks for an update when it is older.

That status call and two sign-ins the SDK has no call for are the only REST left. Everything else, from "Now" to RSVPs to push registration, is a GraphQL document kept as a string in the app and checked against the published schema in CI, the [no-codegen check](/blog/building-audiencekit/#no-codegen-and-a-check-for-that) from the AudienceKit post.

## Ping: "I want to go out tonight"

The feature that shows Hot Mess's priorities best is the Ping. You say you want to go out tonight, optionally name a few of tonight's events or venues in your city, and your friends see it and can answer "I'm in", from the app or straight from the push notification. A Ping ends at 5 AM.

Most of the design is about who doesn't learn anything:

- Pings go to your friends. Venues see how many people pinged them, never who.
- Someone you've blocked never sees your Pings or where you are.
- To bring in someone who isn't on Hot Mess yet, "Add contacts" uses the system contact picker, so the app needs no Contacts permission and the numbers stay on the phone. Once the Ping is sent, the app asks the API for a signed, expiring link to it and opens Messages addressed to the people you picked.
- The link carries an opaque invitation token. Opening it shows the invitation: the note and the places, never the list of who's going. Joining is a separate, signed-in step that checks the invitation hasn't expired, that the person who sent it still has access, and that nobody involved is banned or blocked. Ending the Ping invalidates every invitation to it.

One part of this is a deliberate trade. Forwarding the link forwards the right to join, exactly as forwarding a text invitation would. The app makes no attempt to pretend otherwise, and there is no unsigned fallback: if the API can't mint a link, the share sheet doesn't open.

## Links that open the right thing

Every venue, event, person and Ping has a `hotmess.social` URL, and the same URL works everywhere. On a phone with Hot Mess installed it opens the app. On Android that is App Links, on iOS universal links, and neither association file is hand-maintained: the site fetches `apple-app-site-association` and `assetlinks.json` from AudienceKit, which lists the audience's registered apps, and ships a checked-in copy only for when the API can't answer.

On an iPhone *without* the app, the link opens the Hot Mess App Clip, which does one thing per kind of link and hands everything else to the full app:

| Link | The one thing the clip does | Left for the app |
| --- | --- | --- |
| A venue | Pay tonight's cover, or show the pass you already hold | Who's out, chat |
| An event | Pay the venue's cover for tonight | RSVP, lineup, chat |
| A person | Tip the performer | Follow, posts |
| A Ping | Read the invitation | Joining it |

Apple caps a clip that can be launched from a physical code or tag at 15 MB uncompressed, and the clip is held to that. So it leaves out the Facebook SDK, the image cache, Square and Stripe's full payment sheet, pays with Apple Pay only, and draws its screens from design tokens fixed in the clip rather than linking the AudienceKit UI library. When someone installs the full app afterwards, iOS hands it the clip's keychain and the app takes the sign-in over once. That handoff is one-way, from clip to app, and nothing about the install is treated as proof of who someone is: bans are checked on the server against the account.

## Paying cover, and a pass that works with no signal

Venues that take cover through the app show "Pay cover" on their page, on tonight's events and on Now. The money goes to the venue, not through Hot Mess: at a Stripe venue, Stripe's payment sheet (with Apple Pay or Google Pay) takes it as a direct charge on the venue's own connected account, and at a Square venue, Square's in-app payments SDK charges it to the venue's Square location.

What you get back is a pass with a QR code, and the door is exactly where a phone has no signal. So the code is made on the phone. Each pass carries a secret, and every 30 seconds the app computes a new code: the admission's ID, the current 30-second window, and a truncated HMAC-SHA256 ([RFC 2104](https://www.rfc-editor.org/rfc/rfc2104)) of the two keyed with that secret. If that sounds like a TOTP ([RFC 6238](https://www.rfc-editor.org/rfc/rfc6238)) with the admission bound into it, that's the idea. A screenshot stops scanning within a minute or so, the door allows a couple of windows either side for clock drift, and a sliding colour band on the pass shows staff it's live rather than a still. iOS and Android compute it the same way, and Android draws and reads the codes with ZXing. Scanning is not this app's job: venue staff do that in Velvet, AudienceKit's door app.

## Public pages that never look at you

The website has two jobs. It's the signed-in web app, and it's the public face of every venue and event, which means search engines and link previews.

Those public pages are rendered by a Cloudflare Worker, and the rule is that the anonymous HTML never reads a visitor's cookies or tokens. The Worker calls the API with a service token that holds only `public:read`, renders what any stranger may see, and React hydrates the same page; signing in then enriches it from the browser with the person's own session, at the same URL. Because the server-rendered HTML never depends on who is asking, it can be cached safely: venues for 24 hours, events for 6, discovery and sitemaps for an hour, browsers for 5 minutes. Responses that set cookies, private responses and API failures are never cached, and links carrying a signed invitation skip the cache and are checked on every request.

Visibility is decided on the server, not by hiding things in the browser. Community events leave out their schedule and location, hidden and archived records render almost nothing, chat is never rendered at all, and `/people/` pages are a sign-in shell marked `noindex`. If the public API isn't available, the Worker returns a `503` rather than an indexable page with nothing in it.

## Tests that don't need the internet

The 2017 test suite signed in to Facebook with a token committed to the repository and then called the live API. It could not run offline, and it could not tell a regression from an outage.

The new suites run with no network at all. On iOS, about 1,250 Swift Testing cases cover model decoding against inline fixtures, endpoint construction, deep-link parsing and formatting, and a set of screen tests hosts the real SwiftUI screens (Now, a venue, an event, Ping, a chat room, cover) in a window and reads back what they show through accessibility. Their API is a stub that answers GraphQL by operation name from fixtures and fails the test on any request it wasn't given, so a screen that quietly starts making an extra call breaks its test. On Android, the GraphQL documents, models, deep links, formatting and the venue-chat protocol live in a plain Kotlin `core` module whose 800-odd tests run on the JVM without an Android SDK. The website has unit tests plus a Playwright suite that runs the real Workers runtime against a local fixture API, checking server HTML, hydration and that excluded fields really are excluded.

Where it runs is a cost decision. The iOS app builds, tests and archives in Xcode Cloud rather than GitHub Actions, because GitHub's macOS minutes cost ten times its Linux ones. GitHub Actions still runs the GraphQL document check on every change to Swift sources, and Android and the website build there.

## One build for testers and the store

Hot Mess used to ship a separate "Hot Mess Next" app for testers. Now there is one bundle ID. Every TestFlight and App Store build is a release build; builds from the release branch are ordinary, and builds from any other branch are marked as betas. A beta install that came from TestFlight starts on AudienceKit's preview API, wears a ribboned icon (NEXT or BETA, depending on which server it's pointed at) and can switch servers under Me > About. The same binary from the App Store would be indistinguishable from an ordinary build, and only release-branch builds go to review. Update prompts follow the same split, so nobody is offered a build their TestFlight group doesn't get.

## Try it

Hot Mess is on the App Store (iPhone, iPad and Mac) and Google Play, and [hotmess.social/app/](https://hotmess.social/app/) lets you look around on the web. The [safety page](https://hotmess.social/safety) spells out the location and chat rules this post leans on. If you want to build something like it for your own scene, start with [Building AudienceKit](/blog/building-audiencekit/) and the [AudienceKit developer docs](https://developer.audiencekit.com).
