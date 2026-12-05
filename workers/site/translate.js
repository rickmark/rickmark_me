// Automatic translation of the static site, served by the Worker under /<code>/.
//
// A translated page is the English page with every human-readable text segment
// replaced. Segments are translated by Workers AI and stored in KV per page (and,
// for the header and footer, once per language), so an edited article only sends
// its changed paragraphs to the model. The finished page is stored with the hash
// of the English HTML it came from and is rebuilt when that hash changes.
import { load } from 'cheerio/slim';
import { LANGUAGES, byCode } from './languages.js';

let reasoningAccepted;
export const DEFAULT_MODEL = '@cf/openai/gpt-oss-120b';
const ORIGIN = 'https://rickmark.me';
// Bump to discard every stored page (not the stored segment translations).
const RENDER_VERSION = '1';

const BLOCKS = 'title,h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,blockquote,td,th,caption,summary,legend,label,button,option';
const SKIP = 'script,style,noscript,pre,code,kbd,samp,svg,math,textarea,template,[translate="no"],.notranslate';
const SHARED = 'header.site-header, footer.site-footer';
const ATTRIBUTE_TARGETS = [
  ['meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[property="og:image:alt"], meta[name="twitter:title"], meta[name="twitter:description"], meta[name="twitter:image:alt"]', 'content'],
  ['img[alt]', 'alt'], ['[title]:not(link)', 'title'], ['[aria-label]', 'aria-label'],
];
const LETTERS = /\p{L}/u;
// Serialize as UTF-8 rather than numeric entities, so the model reads plain text.
const PARSE = { encodeEntities: 'utf8' };

export function languagePath(pathname) {
  const match = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  const language = match && byCode(match[1]);
  return language ? { language, path: match[2] || '' } : null;
}

export async function sha(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const key = async text => (await sha(text)).slice(0, 24);

// Collect the page's translatable segments: leaf text blocks (as HTML fragments),
// stray text nodes outside them, and readable attributes.
export function segments($) {
  const found = [];
  const leaves = new Set();
  const skipped = el => $(el).closest(SKIP).length > 0;
  const shared = el => $(el).closest(SHARED).length > 0;
  for (const el of $.root().find(BLOCKS).toArray()) {
    if (skipped(el) || $(el).find(BLOCKS).length) continue;
    leaves.add(el);
    const source = ($(el).html() || '').trim();
    if (LETTERS.test($(el).text())) found.push({ kind: 'html', el, source, shared: shared(el) });
  }
  const walk = node => {
    for (const child of node.children || []) {
      if (child.type === 'text') {
        const text = child.data.trim();
        if (LETTERS.test(text)) found.push({ kind: 'text', node: child, source: text, shared: shared(child.parent) });
      } else if (child.type === 'tag' && !leaves.has(child) && !$(child).is(SKIP)) {
        walk(child);
      }
    }
  };
  const body = $('body').get(0);
  if (body) walk(body);
  for (const [selector, attribute] of ATTRIBUTE_TARGETS) {
    for (const el of $(selector).toArray()) {
      if (skipped(el) && el.tagName !== 'meta') continue;
      const source = ($(el).attr(attribute) || '').trim();
      if (LETTERS.test(source)) found.push({ kind: 'attr', el, attribute, source, shared: shared(el) });
    }
  }
  return found;
}

const tagNames = html => (String(html).match(/<\s*([a-z][a-z0-9]*)/gi) || []).map(t => t.replace(/[<\s]/g, '').toLowerCase()).sort().join(',');

// The model must keep a fragment's markup; reject a translation that changes its
// tags, and strip anything executable it might have introduced.
export function acceptable(source, translation, kind) {
  if (typeof translation !== 'string' || !translation.trim()) return null;
  if (kind !== 'html') return /[<>]/.test(translation) && !/[<>]/.test(source) ? null : translation.trim();
  if (tagNames(source) !== tagNames(translation)) return null;
  const $ = load(`<div>${translation}</div>`, PARSE, false);
  $('script, style, iframe, object, embed').remove();
  $('*').each((_, el) => {
    for (const name of Object.keys(el.attribs || {})) {
      const value = el.attribs[name] || '';
      if (/^on/i.test(name) || /^\s*(javascript|data|vbscript):/i.test(value)) $(el).removeAttr(name);
    }
  });
  return $('div').first().html().trim();
}

function textOf(result) {
  if (typeof result === 'string') return result;
  if (!result) return '';
  if (typeof result.response === 'string') return result.response;
  if (result.response && typeof result.response === 'object') return JSON.stringify(result.response);
  const choice = result.choices?.[0]?.message?.content;
  if (typeof choice === 'string') return choice;
  const message = (result.content || []).find(c => c.type === 'text');
  if (message) return message.text;
  const output = (result.output || []).flatMap(o => o.content || []).find(c => c.type === 'output_text' || typeof c.text === 'string');
  return output?.text || '';
}

function parseTranslations(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) return null;
  try {
    const value = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(value.translations) ? value.translations : null;
  } catch { return null; }
}

function instructions(language) {
  return `You translate a personal technical website by Rick Mark-Penwell, a security, privacy and hardware researcher, from English into ${language.english}.
You receive JSON {"segments": [...]}. Each segment is a short HTML fragment or plain text from one page.
Reply with JSON only: {"translations": [...]}, the same number of items in the same order.
Rules:
- Translate the human-readable text naturally and accurately for a technical ${language.english}-speaking reader.
- Keep every HTML tag and attribute exactly as given (same tags, same href and other attribute values). Only the text between tags changes.
- Never translate the contents of <code>, <kbd> or <samp>, nor URLs, file paths, commands, identifiers, hex values, version numbers or CVE IDs.
- Keep names of people, companies, products, projects and tools as written (for example Rick Mark, Apple, T2, checkra1n, Garage, AudienceKit, Love Wins Media).
- Keep established English technical terms where a ${language.english}-speaking engineer would use them.
- Plain-text segments stay plain text. Do not add notes, quotes or explanations.`;
}

// Translate source strings in batches, returning a Map of source → translation.
// Strings the model fails on are simply absent, and the page keeps the English.
export async function translateAll(env, language, items) {
  const model = env.TRANSLATE_MODEL || DEFAULT_MODEL;
  const batches = [];
  let batch = [];
  let size = 0;
  for (const item of items) {
    if (batch.length && (batch.length >= 40 || size + item.source.length > 6000)) { batches.push(batch); batch = []; size = 0; }
    batch.push(item);
    size += item.source.length;
  }
  if (batch.length) batches.push(batch);
  const results = new Map();
  const run = async (group, attempt = 0) => {
    let translations = null;
    try {
      const input = {
        messages: [
          { role: 'system', content: instructions(language) },
          { role: 'user', content: JSON.stringify({ segments: group.map(item => item.source) }) },
        ],
        max_tokens: 16384,
        temperature: 0.2,
      };
      const options = env.TRANSLATE_GATEWAY ? { gateway: { id: env.TRANSLATE_GATEWAY } } : undefined;
      // Translation needs little reasoning; low effort is several times faster.
      const effort = env.TRANSLATE_REASONING ?? 'low';
      let result;
      if (effort && reasoningAccepted !== false) {
        try {
          result = await env.AI.run(model, { ...input, reasoning_effort: effort }, options);
          reasoningAccepted = true;
        } catch (error) {
          if (reasoningAccepted) throw error;
          reasoningAccepted = false;
          console.warn(`translate: model rejected reasoning_effort (${error}); retrying without it`);
        }
      }
      result ??= await env.AI.run(model, input, options);
      translations = parseTranslations(textOf(result));
    } catch (error) {
      console.error(`translate ${language.code}: ${error}`);
    }
    if (translations?.length === group.length) {
      group.forEach((item, i) => {
        const value = acceptable(item.source, translations[i], item.kind);
        if (value) results.set(item.source, value);
      });
    } else if (group.length > 1 && attempt < 3) {
      const half = Math.ceil(group.length / 2);
      await Promise.all([run(group.slice(0, half), attempt + 1), run(group.slice(half), attempt + 1)]);
    }
  };
  const queue = [...batches];
  const concurrency = Number(env.TRANSLATE_CONCURRENCY || 6);
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) await run(queue.shift());
  }));
  return results;
}

// Internal page links stay in the reader's language; assets, feeds and files do not.
export function localHref(href, language) {
  if (!href || !href.startsWith('/') || href.startsWith('//')) return null;
  const url = new URL(href, ORIGIN);
  if (url.pathname.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(url.pathname)) return null;
  if (['/rss/', '/blog/rss/'].includes(url.pathname) || languagePath(url.pathname)) return null;
  return `/${language.code}${href}`;
}

export function finishPage($, language, path) {
  const url = `${ORIGIN}/${language.code}${path}`;
  $('html').attr('lang', language.hreflang);
  $('link[rel="canonical"]').attr('href', url);
  $('meta[property="og:url"]').attr('content', url);
  $('meta[property="og:locale"]').attr('content', language.locale);
  $('meta[property="og:locale"]').after(`<meta property="og:locale:alternate" content="en_US">`);
  for (const el of $('a[href]').toArray()) {
    if ($(el).attr('hreflang')) continue;
    const href = localHref($(el).attr('href'), language);
    if (href) $(el).attr('href', href);
  }
  // Structured data describes this language version of the page.
  for (const el of $('script[type="application/ld+json"]').toArray()) {
    try {
      const data = JSON.parse($(el).text());
      for (const node of data['@graph'] || [data]) {
        if (node['@type'] === 'BreadcrumbList') {
          for (const item of node.itemListElement || []) {
            const local = typeof item.item === 'string' && item.item.startsWith(`${ORIGIN}/`) && localHref(item.item.slice(ORIGIN.length), language);
            if (local) item.item = `${ORIGIN}${local}`;
          }
          continue;
        }
        if (!['WebPage', 'ProfilePage', 'CollectionPage', 'BlogPosting', 'ScholarlyArticle'].includes(node['@type'])) continue;
        node.inLanguage = language.hreflang;
        for (const field of ['url', '@id']) {
          if (typeof node[field] === 'string' && node[field].startsWith(`${ORIGIN}${path}`)) node[field] = node[field].replace(`${ORIGIN}${path}`, url);
        }
        if (node.mainEntityOfPage?.['@id']?.startsWith(`${ORIGIN}${path}`)) node.mainEntityOfPage['@id'] = node.mainEntityOfPage['@id'].replace(`${ORIGIN}${path}`, url);
        if (['BlogPosting', 'ScholarlyArticle'].includes(node['@type'])) {
          node.translationOfWork = { '@id': `${ORIGIN}${path}#article` };
          node.headline = $('h1').first().text().trim() || node.headline;
        }
      }
      $(el).text(JSON.stringify(data).replace(/</g, '\\u003c'));
    } catch {}
  }
  $('.lang-switch a').removeAttr('aria-current');
  $(`.lang-switch a[hreflang="${language.hreflang}"]`).attr('aria-current', 'true');
  const original = $('<a hreflang="en" lang="en"></a>').attr('href', path).text(language.original);
  const notice = $(`<aside class="translation-notice" translate="no"></aside>`).attr('lang', language.hreflang).text(`${language.notice} `).append(original);
  $('main').first().prepend(notice);
  return $.html();
}

const pageKey = (language, path) => `page:${language.code}:${path}`;
const sharedKey = language => `shared:${language.code}`;

// Build (or rebuild) the translated page from the English HTML and store it.
export async function translatePage(env, language, path, html, source) {
  const $ = load(html, PARSE);
  const found = segments($);
  const stored = await env.TRANSLATIONS.get(pageKey(language, path), 'json');
  const shared = (await env.TRANSLATIONS.get(sharedKey(language), 'json')) || {};
  const own = stored?.segments || {};
  const keys = await Promise.all(found.map(item => key(item.source)));
  const missing = [];
  const seen = new Set();
  found.forEach((item, i) => {
    if ((item.shared ? shared : own)[keys[i]] === undefined && !seen.has(item.source)) {
      seen.add(item.source);
      missing.push(item);
    }
  });
  const fresh = missing.length ? await translateAll(env, language, missing) : new Map();
  const pageSegments = {};
  let sharedChanged = false;
  found.forEach((item, i) => {
    const dictionary = item.shared ? shared : own;
    let value = dictionary[keys[i]];
    if (value === undefined && fresh.has(item.source)) {
      value = fresh.get(item.source);
      if (item.shared) { shared[keys[i]] = value; sharedChanged = true; }
    }
    if (value === undefined) return;
    if (!item.shared) pageSegments[keys[i]] = value;
    if (item.kind === 'html') $(item.el).html(value);
    else if (item.kind === 'attr') $(item.el).attr(item.attribute, value);
    else {
      const [, lead, , trail] = item.node.data.match(/^(\s*)([\s\S]*?)(\s*)$/);
      item.node.data = lead + value + trail;
    }
  });
  const complete = found.every((item, i) => (item.shared ? shared : pageSegments)[keys[i]] !== undefined);
  const out = finishPage($, language, path);
  const writes = [
    // Stored even when some segments failed (those stay English); the cron retries
    // incomplete pages when it has budget left.
    env.TRANSLATIONS.put(pageKey(language, path), JSON.stringify({ html: out, segments: pageSegments }), { metadata: { source, complete } }),
  ];
  if (sharedChanged) writes.push(env.TRANSLATIONS.put(sharedKey(language), JSON.stringify(shared)));
  await Promise.all(writes);
  return { html: out, complete };
}

async function englishPage(env, path) {
  const response = await env.ASSETS.fetch(new Request(`${ORIGIN}${path}`));
  const type = response.headers.get('content-type') || '';
  return { response, html: response.ok && type.includes('text/html') ? await response.text() : null };
}

const sourceHash = html => sha(`${RENDER_VERSION}\n${html}`);

function htmlResponse(body, language, status, extra = {}) {
  return new Response(body, { status, headers: {
    'content-type': 'text/html; charset=utf-8',
    'content-language': language.hreflang,
    'cache-control': 'public, max-age=300',
    ...extra,
  } });
}

export async function serveTranslated(request, env, language, path) {
  const incoming = new URL(request.url);
  if (!path) return Response.redirect(`${incoming.origin}/${language.code}/${incoming.search}`, 301);
  const { response, html } = await englishPage(env, path);
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    const target = location && new URL(location, ORIGIN);
    if (target && target.origin === ORIGIN) {
      return Response.redirect(`${incoming.origin}/${language.code}${target.pathname}${target.search}`, response.status === 308 ? 308 : 301);
    }
    return response;
  }
  if (html === null || response.status !== 200) return response;
  // Legacy aliases are HTML refresh pages; send readers to the translated target.
  const refresh = html.match(/<meta http-equiv="refresh" content="0; url=([^"]+)"/);
  if (refresh) {
    const target = new URL(refresh[1].replace(/&amp;/g, '&'), ORIGIN);
    if (target.origin === ORIGIN) return Response.redirect(`${incoming.origin}/${language.code}${target.pathname}`, 301);
  }
  const head = request.method === 'HEAD';
  const reply = (body, extra) => htmlResponse(head ? null : body, language, 200, extra);
  const source = await sourceHash(html);
  let stored = null;
  if (env.TRANSLATIONS) {
    const { value, metadata } = await env.TRANSLATIONS.getWithMetadata(pageKey(language, path), { type: 'json', cacheTtl: 60 });
    if (value?.html && metadata?.source === source) {
      return reply(value.html, { 'x-translation': metadata.complete ? 'stored' : 'partial' });
    }
    stored = value?.html ? value : null;
  }
  if (!env.AI || !env.TRANSLATIONS) {
    return reply(finishPage(load(html, PARSE), language, path), { 'x-translation': 'unavailable', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' });
  }
  // A first translation takes up to a minute, too long for readers and crawlers to
  // wait. With the queue bound it happens in the background: an outdated stored
  // page is served meanwhile, and a page never translated answers 503 with
  // Retry-After (so crawlers come back) and the English text for readers.
  if (env.TRANSLATE_QUEUE) {
    await env.TRANSLATE_QUEUE.send({ code: language.code, path });
    if (stored) return reply(stored.html, { 'x-translation': 'updating', 'cache-control': 'public, max-age=60' });
    return htmlResponse(head ? null : finishPage(load(html, PARSE), language, path), language, 503, {
      'x-translation': 'queued', 'cache-control': 'no-store', 'retry-after': '300', 'x-robots-tag': 'noindex',
    });
  }
  const page = await translatePage(env, language, path, html, source);
  return reply(page.html, { 'x-translation': page.complete ? 'fresh' : 'partial' });
}

// Queue consumer: translate pages readers or crawlers asked for, skipping any that
// are already current (the same page is often queued several times).
export async function consume(batch, env) {
  const done = new Set();
  for (const message of batch.messages) {
    const language = byCode(message.body?.code);
    const path = message.body?.path;
    const id = `${message.body?.code}:${path}`;
    if (!language || typeof path !== 'string' || !path.startsWith('/') || done.has(id)) { message.ack(); continue; }
    try {
      const { html } = await englishPage(env, path);
      if (html !== null) {
        const source = await sourceHash(html);
        const { metadata } = await env.TRANSLATIONS.getWithMetadata(pageKey(language, path));
        if (metadata?.source !== source || !metadata.complete) await translatePage(env, language, path, html, source);
      }
      done.add(id);
      message.ack();
    } catch (error) {
      console.error(`translate queue ${id}: ${error}`);
      message.retry({ delaySeconds: 120 });
    }
  }
}

// Cron: translate pages whose English changed (or never translated), a few per run,
// so readers rarely wait for a translation.
export async function warm(env, budget = Number(env.TRANSLATE_PAGES_PER_RUN || 4)) {
  if (!env.AI || !env.TRANSLATIONS) return [];
  const sitemap = await (await env.ASSETS.fetch(new Request(`${ORIGIN}/sitemap.xml`))).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  const known = new Map();
  let cursor;
  do {
    const listing = await env.TRANSLATIONS.list({ prefix: 'page:', cursor });
    for (const k of listing.keys) known.set(k.name, k.metadata || {});
    cursor = listing.list_complete ? undefined : listing.cursor;
  } while (cursor);
  const done = [];
  const retry = [];
  for (const path of paths) {
    if (done.length >= budget) break;
    const { html } = await englishPage(env, path);
    if (html === null) continue;
    const source = await sourceHash(html);
    for (const language of LANGUAGES) {
      if (done.length >= budget) break;
      const meta = known.get(pageKey(language, path));
      if (meta?.source === source) {
        if (!meta.complete) retry.push([language, path, html, source]);
        continue;
      }
      await translatePage(env, language, path, html, source);
      done.push(`${language.code}${path}`);
    }
  }
  for (const [language, path, html, source] of retry) {
    if (done.length >= budget) break;
    await translatePage(env, language, path, html, source);
    done.push(`${language.code}${path}`);
  }
  return done;
}
