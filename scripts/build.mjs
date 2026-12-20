import { readFile, readdir, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { Liquid } from 'liquidjs';
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import hljs from 'highlight.js';
import { LANGUAGES, ENGLISH } from '../workers/site/languages.js';
import { heroFigure, thumbnails } from './curves.mjs';
import { renderMathInMarkdown } from './math.mjs';

const output = '_site';
const site = parse(await readFile('site.yml', 'utf8'));
const absolute = value => new URL(String(value), site.url).href;
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const iso = value => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid date: ${value}`);
  return date.toISOString();
};
const md = new MarkdownIt({ html: true, linkify: true, typographer: true, highlight(code, language) {
  const highlighted = language && hljs.getLanguage(language)
    ? hljs.highlight(code, { language }).value : escape(code);
  return `<pre class="highlight"><code class="hljs">${highlighted}</code></pre>`;
}}).use(anchor, { slugify: text => text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]/g, '') });
// Imported articles use Markdown h1 for sections; the page band already renders the
// title as the page's only h1, so demote every heading one level when a body has an h1.
md.core.ruler.push('demote_headings', state => {
  if (!state.tokens.some(t => t.type === 'heading_open' && t.tag === 'h1')) return;
  for (const token of state.tokens) {
    if (token.type === 'heading_open' || token.type === 'heading_close') {
      token.tag = `h${Math.min(6, Number(token.tag.slice(1)) + 1)}`;
    }
  }
});
// Intrinsic image size, read from PNG, GIF, JPEG and WebP headers, to prevent layout shift.
function imageSize(file) {
  let data;
  try { data = readFileSync(file); } catch { return null; }
  if (data.readUInt32BE(0) === 0x89504e47) return [data.readUInt32BE(16), data.readUInt32BE(20)];
  if (data.toString('ascii', 0, 3) === 'GIF') return [data.readUInt16LE(6), data.readUInt16LE(8)];
  if (data.toString('ascii', 8, 12) === 'WEBP' && data.toString('ascii', 12, 16) === 'VP8X') {
    return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
  }
  if (data.toString('ascii', 8, 12) === 'WEBP' && data.toString('ascii', 12, 16) === 'VP8 ') {
    return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
  }
  if (data.toString('ascii', 8, 12) === 'WEBP' && data.toString('ascii', 12, 16) === 'VP8L') {
    const bits = data.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
  }
  if (data[0] === 0xff && data[1] === 0xd8) {
    for (let i = 2; i + 9 < data.length;) {
      const marker = data[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
      }
      i += 2 + data.readUInt16BE(i + 2);
    }
  }
  return null;
}
const defaultImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const src = token.attrGet('src') || '';
  if (src.startsWith('/assets/')) {
    const size = imageSize(src.slice(1));
    if (size) { token.attrSet('width', String(size[0])); token.attrSet('height', String(size[1])); }
  }
  token.attrSet('loading', 'lazy');
  token.attrSet('decoding', 'async');
  return defaultImage(tokens, idx, options, env, self);
};
const liquid = new Liquid({ root: '_includes', jekyllInclude: true, strictFilters: true, timezoneOffset: 0 });
liquid.registerFilter('relative_url', value => value);
liquid.registerFilter('absolute_url', absolute);
liquid.registerFilter('jsonify', json);
liquid.registerFilter('date_to_xmlschema', iso);
liquid.registerFilter('xml_escape', escape);
liquid.registerFilter('date_to_rfc822', value => new Date(value).toUTCString());
site.time = new Date();
site.production = !process.argv.includes('--development');
site.data = {};
for (const file of await readdir('_data')) {
  if (file.endsWith('.yml')) site.data[path.basename(file, '.yml')] = parse(await readFile(`_data/${file}`, 'utf8'));
}
site.curves = { hero: heroFigure(), thumbs: thumbnails() };
async function source(file) {
  const text = await readFile(file, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) throw new Error(`Missing front matter: ${file}`);
  return { ...parse(match[1]), body: text.slice(match[0].length), file };
}
const draftTag = 'working draft';
const allPosts = await Promise.all((await readdir('_posts')).filter(f => f.endsWith('.md')).map(async file => {
  const post = await source(`_posts/${file}`);
  const slug = file.slice(11, -3);
  const research = post.research === true || (post.tags || []).includes(draftTag);
  return { ...post, research, layout: 'post', url: post.permalink || `/blog/${slug}/`, date: iso(post.date), tags: post.tags || [] };
}));
allPosts.sort((a,b) => b.date.localeCompare(a.date) || b.file.localeCompare(a.file));
// Unlisted review copies render at their own URL without changing feeds or navigation.
site.posts = allPosts.filter(post => !post.unlisted);
for (const [i, post] of site.posts.entries()) {
  post.previous = site.posts[i+1];
  post.next = site.posts[i-1];
}
// External works a post cites: keys into _data/references.yml, or inline entries.
const referenceTypes = {
  paper: 'ScholarlyArticle', standard: 'TechArticle', spec: 'TechArticle', docs: 'TechArticle',
  dataset: 'Dataset', software: 'SoftwareSourceCode', talk: 'PresentationDigitalDocument', article: 'Article',
  advisory: 'Report', patent: 'CreativeWork', model: 'SoftwareApplication', post: 'BlogPosting',
};
const referenceGroups = [
  ['paper', 'Papers'], ['standard', 'Standards'], ['spec', 'Specifications'], ['docs', 'Documentation'],
  ['talk', 'Talks'], ['article', 'Articles'], ['advisory', 'Advisories'], ['software', 'Software and repositories'],
  ['dataset', 'Datasets'], ['model', 'Models'], ['patent', 'Patents'], ['post', 'Articles on this site'],
];
const organization = /\b(research|group|forum|institute|technologies|security|apple|microsoft|meta|intel|jedec|arm|texas instruments|qualcomm|google|contributors|team|documentation|database|project|linux|libimobiledevice|asahi|tcpdump|uefi|w3c|developer)\b/i;
function resolveReference(entry, file) {
  const known = typeof entry === 'string' ? site.data.references?.[entry] : entry;
  if (!known) throw new Error(`Unknown reference "${entry}" in ${file}: add it to _data/references.yml`);
  const ref = { key: typeof entry === 'string' ? entry : entry.key, ...known, authors: [].concat(known.authors || []).map(String) };
  if (!ref.title) throw new Error(`Reference without a title in ${file}: ${JSON.stringify(entry)}`);
  if (ref.arxiv && !/^\d{4}\.\d{4,5}$/.test(String(ref.arxiv))) throw new Error(`Bad arXiv id ${ref.arxiv} in ${file}`);
  if (ref.doi && !/^10\.\d{4,9}\/\S+$/.test(String(ref.doi))) throw new Error(`Bad DOI ${ref.doi} in ${file}`);
  if (ref.type && !referenceTypes[ref.type]) throw new Error(`Unknown reference type ${ref.type} in ${file}`);
  ref.arxiv_url = ref.arxiv ? `https://arxiv.org/abs/${ref.arxiv}` : null;
  ref.doi_url = ref.doi ? `https://doi.org/${ref.doi}` : null;
  ref.link = ref.url || ref.arxiv_url || ref.doi_url;
  if (!ref.link || !/^(https:\/\/|\/)/.test(ref.link)) throw new Error(`Reference needs an https or site URL in ${file}: ${ref.title}`);
  return ref;
}
const referenceHtml = (ref, citedBy = [], id = ref.key) => {
  const parts = [];
  if (ref.authors.length) { const names = ref.authors.join(', ').replace(/, et al\.$/, ' et al.'); parts.push(`<span class="ref-authors">${escape(names)}${names.endsWith('.') ? '' : '.'}</span>`); }
  parts.push(`<cite class="ref-title"><a href="${escape(ref.link)}">${escape(ref.title)}</a></cite>.`);
  const where = [ref.venue, ref.publisher].filter(Boolean).join(', ');
  const year = ref.year && !where.includes(String(ref.year)) ? ref.year : null;
  if (where || year) parts.push(`<span class="ref-venue">${escape([where, year].filter(Boolean).join(', '))}.</span>`);
  const ids = [];
  if (ref.arxiv) ids.push(`arXiv:<a href="${ref.arxiv_url}">${escape(ref.arxiv)}</a>`);
  if (ref.doi) ids.push(`doi:<a href="${escape(ref.doi_url)}">${escape(ref.doi)}</a>`);
  if (ids.length) parts.push(`<span class="ref-ids">${ids.join(' · ')}</span>`);
  if (ref.note) parts.push(`<span class="ref-note">${escape(ref.note)}</span>`);
  if (citedBy.length) parts.push(`<span class="ref-cited">Cited in ${citedBy.map(p => `<a href="${escape(p.url)}">${escape(p.title)}</a>`).join(', ')}.</span>`);
  return `<li id="ref-${escape(id)}">${parts.join(' ')}</li>`;
};
const referenceSchema = ref => ({
  '@type': referenceTypes[ref.type] || 'CreativeWork', name: ref.title, url: absolute(ref.link),
  ...(ref.authors.length ? { author: ref.authors.filter(a => a !== 'et al.').map(name => ({'@type': organization.test(name) ? 'Organization' : 'Person', name})) } : {}),
  ...(ref.year ? { datePublished: String(ref.year) } : {}),
  ...(ref.venue ? { isPartOf: ref.venue } : {}),
  ...([ref.arxiv_url, ref.doi_url].filter(u => u && u !== ref.link).length ? { sameAs: [ref.arxiv_url, ref.doi_url].filter(u => u && u !== ref.link) } : {}),
  ...(ref.arxiv || ref.doi ? { identifier: [
    ...(ref.arxiv ? [{'@type': 'PropertyValue', propertyID: 'arXiv', value: String(ref.arxiv)}] : []),
    ...(ref.doi ? [{'@type': 'PropertyValue', propertyID: 'DOI', value: String(ref.doi)}] : []),
  ] } : {}),
});
const citedBy = new Map();
for (const post of allPosts) {
  post.citations = (post.references || []).map(entry => resolveReference(entry, post.file));
  post.references_html = post.citations.length
    ? `<section class="references" aria-labelledby="references">\n<h2 id="references">References</h2>\n<ol translate="no">\n${post.citations.map((ref, i) => referenceHtml(ref, [], ref.key || String(i + 1))).join('\n')}\n</ol>\n</section>`
    : '';
  if (post.unlisted) continue;
  for (const ref of post.citations) if (ref.key) {
    if (!citedBy.has(ref.key)) citedBy.set(ref.key, []);
    citedBy.get(ref.key).push(post);
  }
}
// The site-wide bibliography at /research/references/, grouped by kind of work.
site.bibliography_count = citedBy.size;
site.bibliography_html = referenceGroups.map(([type, label]) => {
  const refs = [...citedBy.keys()].map(key => resolveReference(key, '_data/references.yml')).filter(ref => (ref.type || 'paper') === type)
    .sort((a, b) => a.title.localeCompare(b.title));
  if (!refs.length) return '';
  const id = `refs-${type}`;
  return `<section aria-labelledby="${id}">\n<h2 id="${id}">${label}</h2>\n<ol class="references bibliography" translate="no">\n${refs.map(ref => referenceHtml(ref, citedBy.get(ref.key))).join('\n')}\n</ol>\n</section>`;
}).join('\n');
site.post_years = [];
for (const post of site.posts) {
  const year = post.date.slice(0,4);
  let group = site.post_years.find(g => g.name === year);
  if (!group) site.post_years.push(group = { name: year, items: [] });
  group.items.push(post);
}
// Search snippets are cut near 160 characters; prefer a whole sentence, else whole words.
function snippet(text, limit = 160) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  let out = '';
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > limit) break;
    out += sentence;
  }
  if (out.trim().length >= 70) return out.trim();
  return clean.slice(0, limit - 1).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…';
}
const person = {
  '@type': 'Person', '@id': absolute('/about/#person'), name: site.author.name,
  alternateName: site.author.alternate_names, url: site.author.url,
  image: absolute(site.author.image), jobTitle: site.author.job_title,
  description: site.description, knowsAbout: site.author.knows_about, sameAs: site.social.links,
};
const website = {
  '@type': 'WebSite', '@id': absolute('/#website'), url: absolute('/'), name: site.title,
  alternateName: site.author.name, description: site.description, inLanguage: 'en-US',
  publisher: {'@id': person['@id']}, author: {'@id': person['@id']},
};
const itemList = posts => ({
  '@type': 'ItemList', numberOfItems: posts.length,
  itemListElement: posts.map((post, i) => ({'@type':'ListItem', position: i + 1, url: absolute(post.url), name: post.title})),
});
function firstImage(html) {
  const match = String(html ?? '').match(/<img[^>]+src="(\/assets\/[^"]+)"[^>]*?(?:alt="([^"]*)")?/);
  return match && { src: match[1], alt: match[2] };
}
function seo(page) {
  const name = page.title || site.title;
  const title = page.seo_title || `${name} | ${site.title}`;
  const description = page.description || site.description;
  const metaDescription = snippet(description);
  const url = absolute(page.url);
  const article = page.layout === 'post';
  const draft = article && page.tags.includes(draftTag);
  const inline = article && !page.image && firstImage(page.content);
  const image = page.image || inline?.src || site.author.image;
  const imageAlt = page.image_alt || inline?.alt || (image === site.author.image ? `Portrait of ${site.author.name}` : name);
  const large = image !== site.author.image;
  const size = imageSize(image.replace(/^\//, ''));
  const modified = page.last_modified_at || page.date;
  const node = {
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name, description, inLanguage: 'en-US',
    isPartOf: {'@id': website['@id']}, primaryImageOfPage: {'@type':'ImageObject', url: absolute(image)},
  };
  const graph = [website, person, node];
  if (article) {
    const words = String(page.content ?? '').replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    graph.push({
      '@type': page.research ? 'ScholarlyArticle' : 'BlogPosting', '@id': `${url}#article`,
      headline: name.length > 110 ? snippet(name, 110) : name, name, description, url,
      datePublished: page.date, dateModified: iso(modified),
      ...(draft ? { dateCreated: page.date, creativeWorkStatus: 'Draft' } : {}),
      author: {'@id': person['@id']}, publisher: {'@id': person['@id']},
      mainEntityOfPage: {'@id': node['@id']}, isPartOf: {'@id': website['@id']},
      image: absolute(image), inLanguage: 'en-US', wordCount: words, isAccessibleForFree: true,
      ...(page.tags.length ? { keywords: page.tags.join(', '), articleSection: page.tags.find(t => t !== draftTag) || page.tags[0] } : {}),
      ...(page.citations?.length ? { citation: page.citations.map(referenceSchema) } : {}),
    });
  } else if (page.url === '/about/') {
    node['@type'] = 'ProfilePage';
    node.mainEntity = {'@id': person['@id']};
  } else if (page.url === '/blog/' || page.url === '/research/') {
    node['@type'] = 'CollectionPage';
    node.mainEntity = itemList(page.url === '/research/' ? site.posts.filter(p => p.research || p.tags.includes('research archive')) : site.posts);
  } else if (page.url === '/') {
    node.about = {'@id': person['@id']};
  }
  // Every indexable page is also served machine-translated under /<code>/ by the Worker.
  const translatable = page.layout && page.url.endsWith('/') && page.sitemap !== false && !String(page.robots || '').includes('noindex');
  page.alternates = translatable ? [ENGLISH, ...LANGUAGES].map(l => ({ code: l.code, hreflang: l.hreflang, name: l.name, url: l === ENGLISH ? page.url : `/${l.code}${page.url}` })) : [];
  const alternates = page.alternates.map(l => `<link rel="alternate" hreflang="${l.hreflang}" href="${escape(absolute(l.url))}">`);
  if (translatable) alternates.push(`<link rel="alternate" hreflang="x-default" href="${escape(url)}">`);
  const meta = (key, value, attr = 'property') => value ? `<meta ${attr}="${key}" content="${escape(value)}">` : '';
  return [
    `<title>${escape(title)}</title>`,
    meta('description', metaDescription, 'name'),
    meta('author', site.author.name, 'name'),
    `<link rel="canonical" href="${escape(url)}">`,
    ...alternates,
    meta('og:title', name), meta('og:description', description), meta('og:url', url),
    meta('og:site_name', site.title), meta('og:locale', site.lang),
    meta('og:type', article ? 'article' : page.url === '/about/' ? 'profile' : 'website'),
    meta('og:image', absolute(image)), meta('og:image:alt', imageAlt),
    size ? meta('og:image:width', String(size[0])) + meta('og:image:height', String(size[1])) : '',
    meta('twitter:card', large ? 'summary_large_image' : 'summary', 'name'),
    meta('twitter:title', name, 'name'), meta('twitter:description', metaDescription, 'name'),
    meta('twitter:image', absolute(image), 'name'), meta('twitter:image:alt', imageAlt, 'name'),
    article ? meta('article:published_time', page.date) + meta('article:modified_time', iso(modified)) + meta('article:author', site.author.url) + page.tags.map(tag => meta('article:tag', tag)).join('') : '',
    // Google Scholar reads Highwire Press tags; give working papers and their reference lists.
    page.research ? [meta('citation_title', name, 'name'), meta('citation_author', site.author.name, 'name'),
      meta('citation_publication_date', page.date.slice(0, 10).replace(/-/g, '/'), 'name'),
      page.pdf ? meta('citation_pdf_url', absolute(page.pdf), 'name') : '',
      ...page.citations.map(ref => meta('citation_reference', [`citation_title=${ref.title}`, ...ref.authors.filter(a => a !== 'et al.').map(a => `citation_author=${a}`),
        ref.year && `citation_publication_date=${ref.year}`, ref.venue && `citation_journal_title=${ref.venue}`, ref.arxiv && `citation_arxiv_id=${ref.arxiv}`, ref.doi && `citation_doi=${ref.doi}`].filter(Boolean).join('; '), 'name'))].join('') : '',
    `<script type="application/ld+json">${json({'@context':'https://schema.org', '@graph': graph})}</script>`,
  ].filter(Boolean).join('\n');
}
const written = new Set();
async function emit(url, content) {
  const file = path.join(output, url.replace(/^\//, ''), url.endsWith('/') ? 'index.html' : '');
  if (!path.resolve(file).startsWith(path.resolve(output) + path.sep)) throw new Error(`Unsafe output: ${url}`);
  if (written.has(file)) throw new Error(`Duplicate output: ${url}`);
  written.add(file);
  await mkdir(path.dirname(file), {recursive:true});
  await writeFile(file, content);
}
async function render(page) {
  const context = {site, page};
  let content = page.render_with_liquid === false ? page.body : await liquid.parseAndRender(page.body, context);
  page.markdown = content;
  if (page.math) content = renderMathInMarkdown(content);
  if (page.file.endsWith('.md')) content = md.render(content);
  page.content = content;
  context.seo = seo(page);
  let layout = page.layout;
  const seen = new Set();
  while (layout) {
    if (seen.has(layout)) throw new Error(`Layout cycle: ${layout}`);
    seen.add(layout);
    const filename = `_layouts/${layout}.html`;
    const text = await readFile(filename, 'utf8');
    const template = text.startsWith('---\n') ? await source(filename) : {body:text};
    content = await liquid.parseAndRender(template.body, {...context, content});
    layout = template.layout;
  }
  return content;
}
await rm(output, {recursive:true, force:true});
await mkdir(output);
for (const post of site.posts.filter(p => p.export_bibtex)) {
  const slug = path.basename(post.file, '.md').slice(11);
  const year = post.date.slice(0, 4);
  const title = post.title.replace(/[&%$#_{}]/g, '\\$&');
  if (!post.research) throw new Error('Citation exports require research metadata: ' + post.file);
  post.paper_kind = post.tags.includes(draftTag) ? 'Working draft' : 'Research article';
  post.revision = createHash('sha256').update(await readFile(post.file)).digest('hex').slice(0, 12);
  post.bib_url = `/citations/${slug}.bib`;
  await emit(post.bib_url, `@misc{markpenwell-${year}-${slug},
  author = {${site.author.name}},
  title = {{${title}}},
  year = {${year}},
  note = {${post.paper_kind}, source revision ${post.revision}},
  url = {${absolute(post.url)}}
}
`);
}
await cp('assets', `${output}/assets`, {recursive:true});
const lightSyntax = await readFile('node_modules/highlight.js/styles/github.css', 'utf8');
const darkSyntax = await readFile('node_modules/highlight.js/styles/github-dark.css', 'utf8');
await writeFile(`${output}/assets/syntax.css`, `${lightSyntax}\n@media (prefers-color-scheme: dark) {\n${darkSyntax}\n}\n.prose pre code.hljs { background: transparent; padding: 0; }\n`);
for (const file of ['favicon.ico', 'facicon.ico']) await cp(file, `${output}/${file}`);
await cp('CNAME', `${output}/CNAME`);
await writeFile(`${output}/.nojekyll`, '');
const pages = [...allPosts];
for (const [file, url] of Object.entries({'index.html':'/', 'about.md':'/about/', 'research/cv.html':'/about/cv/', 'research/timeline.html':'/research/timeline/', 'products.html':'/products/', 'blog/index.html':'/blog/', 'research/index.html':'/research/', 'research/references.html':'/research/references/', '404.md':'/404.html', 'robots.txt':'/robots.txt', 'llms.txt':'/llms.txt', 'blog/rss.html':'/blog/rss/', 'rss.html':'/rss/', 'blog/robots.txt':'/blog/robots.txt'})) {
  const page = await source(file);
  pages.push({...page, url:page.permalink || url});
}
for (const file of await readdir('redirects')) {
  const page = await source(`redirects/${file}`);
  pages.push({...page, url:page.permalink});
}
const redirects = {};
for (const page of pages) {
  if (page.redirect_to) redirects[page.url] = absolute(page.redirect_to);
  else await emit(page.url, await render(page));
  for (const alias of page.redirect_from || []) {
    if (redirects[alias]) throw new Error(`Duplicate alias: ${alias}`);
    redirects[alias] = absolute(page.url);
  }
}
for (const [from,to] of Object.entries(redirects)) {
  await emit(from, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting</title><link rel="canonical" href="${escape(to)}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=${escape(to)}"></head><body><p>This page moved to <a href="${escape(to)}">${escape(to)}</a>.</p></body></html>`);
}
// Interactive figures from the ECC research archive: vendored unchanged, served as
// standalone pages with a bar linking back to the site (see _data/interactives.yml).
for (const item of site.data.interactives.items) {
  const url = `/research/interactives/${item.slug}/`;
  if (item.local_include) {
    const figure = (await readFile(`_includes/${item.local_include}`, 'utf8'))
      .replaceAll('href="#r2-evidence"', 'href="/research/interactives/curve-evidence/"');
    await emit(url, `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(item.title)} · Rick Mark</title><meta name="description" content="${escape(item.summary)}">
<link rel="canonical" href="${escape(absolute(url))}"><link rel="stylesheet" href="/assets/style.css">
<style>main.figure-page{max-width:880px;margin:auto;padding:clamp(8px,3vw,30px)}.figure-page nav{display:flex;gap:6px 20px;flex-wrap:wrap;font:500 14px/1.6 system-ui}.figure-page h1{font-size:clamp(26px,5vw,42px);line-height:1.15;margin:24px 0 12px}.figure-page a{color:var(--accent)}.figure-page figcaption small a[href="${url}"]{display:none}</style>
</head><body><main class="figure-page"><nav><a href="/research/#interactives">← All interactives</a><a href="/research/unified-1024-bit-koblitz-construction/">1,024-bit model</a><a href="/blog/wip-p256-half-point-polynomial/">k1 findings</a><a href="/blog/contrived-r2/">r2 experiment</a></nav>
<h1>${escape(item.title)}</h1><p>${escape(item.summary)}</p>${figure}</main></body></html>`);
    continue;
  }
  const bar = `<nav style="position:sticky;top:0;z-index:1000;display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center;padding:8px 16px;background:#1b1c1e;color:#ecebe6;font:500 14px/20px 'IBM Plex Sans',system-ui,sans-serif;border-bottom:2px solid #f0a53a"><a href="/research/#interactives" style="color:#f0a53a;text-decoration:none">← rickmark.me research</a><a href="/research/ecc-curve-research/" style="color:#ecebe6;text-decoration:none">ECC reading guide</a><a href="${escape(`${site.data.interactives.source}/${encodeURIComponent(item.source_file)}`.replace('/tree/', '/blob/'))}" rel="noopener" style="color:#9b9ea4;text-decoration:none">Source on GitHub ↗</a></nav>`;
  let html = await readFile(`research/interactives/${item.slug}.html`, 'utf8');
  if (!html.includes('<body>')) throw new Error(`Interactive without <body>: ${item.slug}`);
  // Relative links point into the archive's artifacts folder; send them to GitHub.
  html = html.replace(/href="(?![a-z]+:|[#/])([^"]+)"/g, (_, rel) => `href="${site.data.interactives.source.replace('/tree/', '/blob/')}/${rel}"`);
  html = html.replace('</head>', `<link rel="canonical" href="${escape(absolute(url))}">\n<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">\n</head>`).replace('<body>', `<body>\n${bar}`);
  await emit(url, html);
}
await emit('/redirects.json', JSON.stringify(redirects, null, 2));
const indexable = pages.filter(p => p.sitemap !== false && !p.redirect_to);
// Listing pages change whenever a post they list does.
const newest = posts => posts.map(p => iso(p.last_modified_at || p.date)).sort().at(-1);
const listingDates = {'/': newest(site.posts), '/blog/': newest(site.posts), '/research/': newest(site.posts.filter(p => p.research))};
for (const page of indexable) if (!page.date && !page.last_modified_at && listingDates[page.url]) page.last_modified_at = listingDates[page.url];
const lastmod = p => p.last_modified_at || p.date ? `<lastmod>${iso(p.last_modified_at || p.date)}</lastmod>` : '';
// Each page's language versions, in the sitemap hreflang format search engines read.
const hreflangs = p => (p.alternates || []).map(l => `<xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${escape(absolute(l.url))}"/>`).join('') + (p.alternates?.length ? `<xhtml:link rel="alternate" hreflang="x-default" href="${escape(absolute(p.url))}"/>` : '');
const urlset = body => `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${body}</urlset>`;
await emit('/sitemap.xml', urlset(indexable.map(p => `<url><loc>${escape(absolute(p.url))}</loc>${lastmod(p)}${hreflangs(p)}</url>`).join('')));
// Machine-translated pages are served by the Worker, not written to _site.
await emit('/sitemap-translations.xml', urlset(indexable.flatMap(p => (p.alternates || []).filter(l => l.code !== 'en').map(l => `<url><loc>${escape(absolute(l.url))}</loc>${lastmod(p)}${hreflangs(p)}</url>`)).join('')));
await emit('/blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>${escape(site.title)}</title><id>${site.url}/blog/</id><link href="${site.url}/blog/feed.xml" rel="self"/><link href="${site.url}/blog/"/><updated>${site.posts[0].date}</updated><author><name>${escape(site.author.name)}</name><uri>${site.author.url}</uri></author>${site.posts.slice(0,100).map(p => `<entry><title>${escape(p.title)}</title><id>${absolute(p.url)}</id><link href="${absolute(p.url)}"/><published>${p.date}</published><updated>${iso(p.last_modified_at || p.date)}</updated><summary>${escape(p.description)}</summary><content type="html">${escape(p.content)}</content></entry>`).join('')}</feed>`);
const fullText = page => `# ${page.title}\n\nURL: ${absolute(page.url)}\n${page.date ? `Published: ${page.date.slice(0, 10)}\n` : ''}${page.last_modified_at ? `Updated: ${iso(page.last_modified_at).slice(0, 10)}\n` : ''}${page.tags?.length ? `Tags: ${page.tags.join(', ')}\n` : ''}Author: ${site.author.name}\nSummary: ${page.description}\n\n${page.markdown.trim()}\n${page.citations?.length ? `\n## References\n\n${page.citations.map(ref => `- ${[ref.authors.join(', '), ref.title, [ref.venue, ref.year].filter(Boolean).join(', '), ref.arxiv && `arXiv:${ref.arxiv}`, ref.doi && `doi:${ref.doi}`].filter(Boolean).join('. ')}. ${absolute(ref.link)}`).join('\n')}\n` : ''}`;
const about = pages.find(p => p.url === '/about/');
await emit('/llms-full.txt', `# ${site.author.name}: full text\n\n> Complete text of every article on ${site.url}, newest first, for language models and offline readers. Each article lists its canonical URL and date; cite the canonical URL. Articles tagged "working draft" are unfinished research. A shorter guide is at ${absolute('/llms.txt')}.\n\n${[about, ...site.posts].map(fullText).join('\n---\n\n')}`);
console.log(`Built ${indexable.length} canonical pages and ${Object.keys(redirects).length} redirects to ${output} using Node ${process.version}.`);
