import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { parse } from 'yaml';
import { LANGUAGES } from '../workers/site/languages.js';

const site = parse(await readFile('site.yml', 'utf8'));
const absolute = value => new URL(String(value), site.url).href;
const baseline = JSON.parse(await readFile('scripts/fixtures/migration.json', 'utf8'));
const filename = pathname => `_site${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`;
const read = pathname => readFile(filename(pathname), 'utf8');
const xml = async pathname => {
  const content = await read(pathname);
  assert.equal(XMLValidator.validate(content), true, `Invalid XML: ${pathname}`);
  return new XMLParser().parse(content);
};
const sitemap = await xml('/sitemap.xml');
const urls = sitemap.urlset.url.map(entry => entry.loc);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
assert(urls.length >= baseline.urls.length);
for (const url of baseline.urls) assert(urls.includes(url), `Lost canonical URL: ${url}`);
const translated = (await xml('/sitemap-translations.xml')).urlset.url.map(entry => entry.loc);
assert.deepEqual(new Set(translated), new Set(urls.flatMap(url => LANGUAGES.map(l => url.replace(site.url, `${site.url}/${l.code}`)))), 'Translated sitemap');
assert((await read('/robots.txt')).includes(`Sitemap: ${site.url}/sitemap-translations.xml`));
const guide = await read('/llms.txt');
const llmsFull = await read('/llms-full.txt');
assert(!guide.includes('{{') && !guide.includes('{%'), 'Unrendered AI guide');
const research = load(await read('/research/'));
const paperUrls = new Set(research('.paper-list a').map((_, el) => absolute(research(el).attr('href'))).get());
const cv = load(await read('/about/cv/'));
const orcid = site.social.links.find(link => link.startsWith('https://orcid.org/'));
assert(orcid, 'Missing ORCID profile');
for (const page of [cv, load(await read('/about/'))]) {
  assert(page(`main a[href="${orcid}"]`).text().includes(orcid.split('/').pop()), 'Missing ORCID iD');
}
assert.equal(cv('h1').text(), site.author.name);
const cvPath = cv('main a[download]').attr('href');
assert.equal(cvPath, '/assets/cv/rick-mark-penwell.pdf');
assert((await read(cvPath)).startsWith('%PDF-'), 'Missing CV PDF');
for (const link of research('nav.research-links a[href^="#"]').toArray()) {
  assert.equal(research(link.attribs.href).length, 1, 'Missing research section ' + link.attribs.href);
}
const articleUrls = [];
for (const url of urls) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, site.url);
  const pathname = parsed.pathname;
  assert(!['/404.html', '/robots.txt', '/llms.txt', '/llms-full.txt'].includes(pathname));
  const content = await read(pathname);
  const $ = load(content);
  assert.deepEqual($('link[rel="canonical"]').map((_,el) => $(el).attr('href')).get(), [url]);
  assert($('meta[name="description"]').attr('content'), `Missing description: ${url}`);
  const alternates = $('link[rel="alternate"][hreflang]').map((_,el) => [[$(el).attr('hreflang'), $(el).attr('href')]]).get();
  assert.deepEqual(Object.fromEntries(alternates), Object.fromEntries([['en', url], ...LANGUAGES.map(l => [l.hreflang, `${site.url}/${l.code}${pathname}`]), ['x-default', url]]), `hreflang links: ${url}`);
  assert.equal($('.lang-switch a').length, LANGUAGES.length + 1, `Language switcher: ${url}`);
  assert(!$('meta[name="robots"]').attr('content')?.includes('noindex'), url);
  assert.equal($('meta[http-equiv="refresh"]').length, 0);
  assert($('h1').length > 0, `Missing heading: ${url}`);
  const schemas = $('script[type="application/ld+json"]').map((_,el) => JSON.parse($(el).text())).get().flatMap(s => s['@graph'] || [s]);
  assert(schemas.length > 0);
  assert(schemas.some(s => s['@type'] === 'Person' && s['@id'] === `${site.url}/about/#person`), `Missing Person: ${url}`);
  assert(schemas.some(s => s['@id'] === `${site.url}/about/#person` && s.sameAs?.includes(orcid)), `Missing author ORCID: ${url}`);
  assert(schemas.some(s => s['@type'] === 'WebSite'), `Missing WebSite: ${url}`);
  assert($('meta[name="description"]').attr('content').length <= 160, `Long meta description: ${url}`);
  assert.equal($('h1').length, 1, `Expected one h1: ${url}`);
  for (const heading of $('h1, h2, h3, h4, h5, h6').toArray()) assert($(heading).text().trim(), `Empty heading: ${url}`);
  assert($('meta[property="og:image"]').attr('content')?.startsWith(site.url), `Missing og:image: ${url}`);
  assert($('meta[property="og:image:alt"]').attr('content'), `Missing og:image:alt: ${url}`);
  assert(llmsFull.includes(`URL: ${url}`) || !pathname.startsWith('/blog/') || pathname === '/blog/', `Missing from llms-full.txt: ${url}`);
  for (const image of $('main img').toArray()) {
    const alt = $(image).attr('alt');
    const decorative = alt === '' && ($(image).hasClass('post-cover') || $(image).closest('.shot, .family-tile, .portrait').length);
    assert(alt || decorative, `Image without alt text: ${url} ${$(image).attr('src')}`);
    if ($(image).attr('src')?.startsWith('/')) assert($(image).attr('width') && $(image).attr('height'), `Image without dimensions: ${url} ${$(image).attr('src')}`);
  }
  const tagScripts = $('head script').filter((_, el) => $(el).text().includes("event:'gtm.js'"));
  assert.equal(tagScripts.length, 1, `Tag Manager bootstrap: ${url}`);
  assert(tagScripts.text().includes(`'${site.google_tag_manager}'`), `Tag Manager ID: ${url}`);
  assert.equal($('script[src*="googletagmanager.com"]').length, 0, `Duplicate loader: ${url}`);
  const fallback = load(content, { scriptingEnabled: false });
  assert.equal(fallback('body > noscript iframe').attr('src'), `https://www.googletagmanager.com/ns.html?id=${site.google_tag_manager}`);
  const article = schemas.find(s => ['BlogPosting', 'ScholarlyArticle'].includes(s['@type']));
  if (article) {
    articleUrls.push(url);
    if ($('.paper-record').length) {
      assert.equal(article['@type'], 'ScholarlyArticle');
      const bib = await read($('.paper-record a[download]').attr('href'));
      const kind = article.creativeWorkStatus === 'Draft' ? 'Working draft' : 'Research article';
      const revision = $('.paper-record code').text();
      assert.match(revision, /^[a-f0-9]{12}$/);
      assert(bib.includes(`${kind}, source revision ${revision}`), 'Citation status or revision mismatch ' + url);
      assert(bib.includes('url = {' + url + '}'), 'Citation URL mismatch ' + url);
      assert(bib.includes('author = {' + site.author.name + '}'), 'Citation author mismatch ' + url);
      assert(bib.includes('year = {' + article.datePublished.slice(0, 4) + '}'), 'Citation year mismatch ' + url);
    }
    assert(llmsFull.includes(`URL: ${url}`), `Missing article from llms-full.txt: ${url}`);
    assert(article, url);
    assert(article.datePublished && article.author?.['@id'], `Incomplete article schema: ${url}`);
    const draft = $('.post-meta .tag').map((_, el) => $(el).text()).get().includes('working draft');
    assert.equal(article.creativeWorkStatus === 'Draft', draft, `Draft status: ${url}`);
    if (draft) assert.equal(article['@type'], 'ScholarlyArticle', url);
    assert.equal(paperUrls.has(url), article['@type'] === 'ScholarlyArticle', `Research listing: ${url}`);
    assert(guide.includes(`](${url})`), url);
    assert($('.post-meta time').text().trim(), `Missing article date: ${url}`);
    const cited = $('section.references > ol > li');
    assert.equal(article.citation?.length || 0, cited.length, `Reference list and schema citations differ: ${url}`);
    for (const citation of article.citation || []) assert(citation.name && /^https:\/\//.test(citation.url), `Incomplete citation: ${url}`);
    for (const link of $('section.references a').toArray()) assert(/^(https:\/\/|\/)/.test($(link).attr('href')), `Bad reference link: ${url}`);
    if (article['@type'] === 'ScholarlyArticle') assert.equal($('meta[name="citation_reference"]').length, cited.length, `Scholar citation tags: ${url}`);
    if (cited.length) assert(llmsFull.includes(absolute(article.citation[0].url)), `References missing from llms-full.txt: ${url}`);
  }
  for (const image of $('img').toArray()) {
    const src = $(image).attr('src');
    if (src?.startsWith('/')) await access(`_site${new URL(src, site.url).pathname}`);
  }
}
// The bibliography lists every cited work once, each linking back to an article that cites it.
const bibliography = load(await read('/research/references/'));
const entries = bibliography('ol.bibliography > li');
assert(entries.length > 0, 'Empty bibliography');
assert.equal(new Set(entries.map((_, el) => bibliography(el).attr('id')).get()).size, entries.length, 'Duplicate bibliography entries');
for (const link of bibliography('.ref-cited a').toArray()) assert(urls.includes(new URL(bibliography(link).attr('href'), site.url).href), `Bibliography links a missing article: ${bibliography(link).attr('href')}`);
assert(load(await read('/404.html'))('meta[name="robots"]').attr('content').includes('noindex'));
assert((await read('/robots.txt')).includes(`Sitemap: ${site.url}/sitemap.xml`));
const feed = await xml('/blog/feed.xml');
assert.equal(feed.feed.entry.length, Math.min(100, articleUrls.length));
for (const entry of feed.feed.entry) assert(urls.includes(entry.id), `Invalid feed URL: ${entry.id}`);
const redirects = JSON.parse(await read('/redirects.json'));
for (const [from,to] of Object.entries(baseline.redirects)) assert.equal(redirects[from], to, `Lost redirect: ${from}`);
for (const [from,to] of Object.entries(redirects)) {
  const $ = load(await read(from));
  assert.equal($('link[rel="canonical"]').attr('href'), to);
  assert($('meta[http-equiv="refresh"]').attr('content').includes(to));
  assert(!urls.includes(site.url + from), `Redirect in sitemap: ${from}`);
  const visited = new Set([from]);
  let target = to;
  while (new URL(target).origin === site.url) {
    const next = new URL(target).pathname;
    assert(!visited.has(next), `Redirect cycle: ${from}`);
    visited.add(next);
    if (!redirects[next]) { assert(urls.includes(target), `Broken redirect: ${from}`); break; }
    target = redirects[next];
  }
}
for (const [url, article] of Object.entries(baseline.articles)) {
  const $ = load(await read(url));
  const code = $('pre').map((_,el) => createHash('sha256').update($(el).text()).digest('hex')).get();
  assert.deepEqual(code, article.code, `Changed code samples: ${url}`);
  const ids = new Set($('[id]').map((_,el) => $(el).attr('id')).get());
  for (const id of article.headings) assert(ids.has(id), `Lost heading anchor: ${url}#${id}`);
}
for (const file of ['Gemfile', 'package.json', 'site.yml', 'scripts/build.mjs', 'workers/site/src.js', 'tmp/rickmark-shots/lumiere-host.png']) {
  await assert.rejects(access(`_site/${file}`), `Build source exposed: ${file}`);
}
console.log(`Validated ${urls.length} pages, ${Object.keys(redirects).length} redirects, SEO, feed, analytics, images, code samples and legacy anchors.`);

for (const pathname of ['/blog/rss/', '/rss/']) {
  const rss = (await xml(pathname)).rss.channel;
  assert.equal(rss.item.length, feed.feed.entry.length);
  for (const item of rss.item) {
    assert(urls.includes(item.link), `Invalid RSS URL: ${item.link}`);
    assert(Number.isFinite(Date.parse(item.pubDate)), `Invalid RSS date: ${item.pubDate}`);
    assert(item['content:encoded'], `Missing RSS content: ${item.link}`);
  }
  assert(!urls.includes(`${site.url}${pathname}`));
}
assert((await read('/blog/robots.txt')).includes(`Sitemap: ${site.url}/sitemap.xml`));
for (const pathname of ['/favicon.ico', '/facicon.ico']) await access(filename(pathname));
