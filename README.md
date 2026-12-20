# rickmark.me

Rick Mark-Penwell's personal site and blog. A Node-based static generator renders
Markdown with markdown-it and Liquid templates with LiquidJS into `_site`.
Ruby, Jekyll and Python are not required to build, validate or deploy the site.

## Local development

Use Node 24 (see `.node-version`):

```sh
npm ci
npm test
npm run dev
```

`npm run build` produces the production site and validates it. `npm run dev` runs
Wrangler locally, building the same production output before serving it. For output
without Google Analytics, run `npm run build:dev` and serve `_site` with a static server.
`npm run check` performs a Wrangler deployment dry run without publishing anything.

## Content and templates

- `site.yml`: site URL, author, profiles and Google Tag Manager container ID.
- `_posts/YYYY-MM-DD-slug.md`: articles with YAML front matter (`title`, `date`,
  `description`, optional `tags`, `image`, `last_modified_at`, `redirect_from`).
- `_includes` and `_layouts`: Liquid components and page layouts.
- `_data`: YAML product and link directories.
- `scripts/build.mjs`: build inputs, Markdown rendering, metadata and generated indexes.

Posts retain `/blog/<slug>/` URLs. Imported articles set `render_with_liquid: false`
so code samples remain literal. Templates use the familiar Liquid include syntax;
Liquid is rendered by JavaScript, not Jekyll. To add a standalone page, register its
source and URL in the build script's page list. Assets are copied from `assets/` and the two root favicon files;
source files, dependencies, scratch files and design documents are not published.

The RSS 2.0 feed is available at `/blog/rss/` and `/rss/` (with slashless URLs
redirecting to these paths). The Atom feed remains at `/blog/feed.xml`.
Both `/robots.txt` and `/blog/robots.txt` permit crawling. The favicon is
available at `/favicon.ico` and the legacy alias `/facicon.ico`.

## Research status

When finishing a working paper, set `research: true` in its front matter and remove
the `working draft` tag and introductory notice. This retains the research listing
and citation metadata. Describe any untested claims or pending standards approval
in the article itself.

## SEO, AI discovery and legacy URLs

Every build generates canonical links, social metadata (with an `og:image` for every
page: the post's `image`, else its first inline image, else the portrait), a JSON-LD
graph (WebSite, Person, the page, and BlogPosting, or ScholarlyArticle for posts with
`research: true` or the `working draft` tag), a sitemap at `/sitemap.xml`, an Atom feed at `/blog/feed.xml`,
`/llms.txt` (a guide with every article's summary) and `/llms-full.txt` (the full
Markdown of every article). Keep each post's `description` a real summary: search
results show the first ~160 characters, and the build trims longer ones at a sentence
boundary for the meta description while the full text feeds social cards and the
Research page. Use `seo_title` to override a page's `<title>`. Markdown images get
their width and height automatically; give each a descriptive alt text. `robots.txt` permits search and AI crawlers and advertises
the sitemap. Allowing all crawlers also allows training crawlers. `llms.txt` is a
supplemental reading guide, not a guarantee of indexing or AI citations.

Set `last_modified_at` only when an article changes substantively. Submit
`https://rickmark.me/sitemap.xml` in the verified Google Search Console property.
The build does not submit to Search Console automatically.

`redirect_from` creates HTML refresh pages with canonical links and an entry in
`redirects.json`. `redirect_to` supports externally moved articles. Both the old root
paths and `/blog/` aliases are preserved, including `untitled`, `untitled-2` and
`untitled-3`. The Cloudflare Worker issues HTTP 301 redirects from the old blog
subdomain to the main site's `/blog/` paths, preserving queries. It then serves the
same `_site` content through its static assets binding.

`npm test` builds and validates canonical URLs, redirects, sitemap exclusions,
structured data, feed XML, analytics, images, original article code samples and
legacy heading anchors, then tests Worker behavior. The migration fixture under
`scripts/fixtures` captures the pre-migration URL, redirect, code and anchor contract.
When intentionally changing an existing code sample or removing an old anchor, review
and update its fixture too. New posts do not require updating the fixture.

## References and citations

External works live once in `_data/references.yml` (title, authors, venue, year, and
an `arxiv` id, `doi` or `url`). A post cites them by key in its front matter:

```yaml
references:
  - sec2
  - glv-2001
  - {"title": "rickmark/badusb (source repository)", "url": "https://github.com/rickmark/badusb", "type": "software"}
```

The build renders a numbered References section at the end of the post, adds a
schema.org `citation` list to the article's JSON-LD, Google Scholar `citation_reference`
tags on research articles, a References block in `/llms-full.txt`, and lists every keyed
work on `/research/references/` with links back to the articles citing it. An unknown
key, a malformed arXiv id or DOI, or a missing URL fails the build. Verify each new entry
against its source before adding it.

## Automatic translation

Every indexable page is also served machine-translated under a language prefix:
`/es/`, `/de/`, `/fr/`, `/pt/`, `/ja/` and `/zh/` (for example `/de/blog/<slug>/`).
Nothing is committed for this: the Worker (`workers/site/translate.js`) fetches the
English page from the static assets, sends its text to Workers AI and stores the
finished page in the `TRANSLATIONS` KV namespace together with a hash of the English
HTML. When a page changes, only its new or edited paragraphs go back to the model;
header and footer text is translated once per language. A cron trigger every ten
minutes pre-translates new and changed pages (`TRANSLATE_PAGES_PER_RUN` per run, about
six hours for a first full pass). A page requested before it is translated is
queued (`TRANSLATE_QUEUE`, translated in the background within a few minutes) and
answers `503` with `Retry-After` meanwhile, so crawlers come back instead of
indexing English; an edited page keeps serving its previous translation until the
new one is ready. Translation uses `reasoning_effort: low` (`TRANSLATE_REASONING`).

- Languages live in `workers/site/languages.js`; the build reads the same list for
  the footer language switcher and the `hreflang` links in every page's head.
- Code blocks, inline `code`, scripts, structured data and anything marked
  `translate="no"` or `class="notranslate"` stay in English. Translated pages keep
  internal links in the reader's language and show a notice linking the original.
- Translated pages are indexable: each has its own canonical URL, `hreflang` links
  to every version, JSON-LD with `inLanguage` (articles add `translationOfWork`),
  and is listed in `/sitemap-translations.xml`, which `robots.txt` advertises.
  Submit that sitemap in Search Console too.
- A segment the model mangles (changed markup or an error) stays in English and the
  cron retries it. The `X-Translation` response header says `stored`, `fresh`,
  `partial`, `updating`, `queued` or `unavailable` (no AI binding: English with
  `noindex`).
- `TRANSLATE_MODEL` in `wrangler.jsonc` picks the model (default
  `@cf/openai/gpt-oss-120b`). Third-party models such as `anthropic/claude-…` also
  work through the AI binding when `TRANSLATE_GATEWAY` names an AI Gateway with
  Unified Billing.
- Wrangler creates the KV namespace and the queue on deploy. To retranslate everything,
  bump `RENDER_VERSION` in `translate.js` (re-renders pages) or clear the namespace.

## Cloudflare deployment

The root `wrangler.jsonc` serves `_site` with the `ASSETS` binding and runs
`npm run build` before deployment. Cloudflare Workers Builds settings:

- Repository root: `/`
- Deploy command: `npx wrangler deploy`
- Build command: leave empty (Wrangler runs the checked-in build command)

```sh
npx wrangler login
npx wrangler whoami
npm run deploy
```

The configured account is Love Wins Media, Inc. Routes `rickmark.me/*` and
`blog.rickmark.me/*` use the existing Cloudflare-proxied DNS records. Keep both records
proxied and edge certificates active. Routes avoid Custom Domain error 100117 when
records already exist. The main site is served from uploaded static assets, without
fetching the DNS origin. After deployment, verify the homepage, sitemap and old HTTPS
blog URLs. See [Cloudflare Worker routes](https://developers.cloudflare.com/workers/configuration/routing/routes/).

The GitHub Pages workflow also builds with Node and publishes `_site` on pushes to
`master`; `.nojekyll` prevents further processing. `CNAME` preserves the custom domain.

## Historical import tools

The old Ghost articles were recovered from the Wayback Machine. `tools/fetch.py` and
`tools/convert.py` are optional historical Python import utilities, not part of the
build or deployment. The previous Rails resume site remains at the `v1` tag.

## Research CV and research citations

Edit `research/cv.html` for the web CV. Run `node scripts/prepare-cv.mjs`,
open `tmp/cv-print.html` and print to Letter PDF without headers or footers.
Replace `assets/cv/rick-mark-penwell.pdf` and check the page count and links.
Keep historical author names in `site.yml` and add verified profile URLs to
`social.links` only after confirming ownership.

For a single-author research article or working draft, set `export_bibtex: true` in front matter
to include its description, canonical URL, Git history and BibTeX download.
Source revisions show the first 12 hexadecimal digits of the SHA-256 of the Markdown file.
Use the article date for `date` and supply `last_modified_at` for a known revision.
