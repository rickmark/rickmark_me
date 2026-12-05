import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import worker from "./src.js";
import { acceptable, consume, localHref, warm } from "./translate.js";
import { LANGUAGES } from "./languages.js";

// Serves the built _site the way the assets binding does (auto trailing slash).
const assets = { async fetch(request) {
  const { pathname } = new URL(request.url);
  if (!pathname.endsWith("/") && !/\.[a-z0-9]+$/i.test(pathname)) {
    try { await readFile(`_site${pathname}/index.html`); return new Response(null, { status: 307, headers: { location: `${pathname}/` } }); } catch {}
  }
  const file = `_site${pathname}${pathname.endsWith("/") ? "index.html" : ""}`;
  try {
    const type = file.endsWith(".html") ? "text/html; charset=utf-8" : file.endsWith(".xml") ? "application/xml" : "text/plain";
    return new Response(await readFile(file), { headers: { "content-type": type } });
  } catch { return new Response("missing", { status: 404, headers: { "content-type": "text/html" } }); }
} };

function kv() {
  const store = new Map();
  return { store,
    async get(key, type) { const v = store.get(key); return v ? (type === "json" ? JSON.parse(v.value) : v.value) : null; },
    async getWithMetadata(key, options) { const v = store.get(key); return { value: v ? JSON.parse(v.value) : null, metadata: v?.metadata ?? null }; },
    async put(key, value, options = {}) { store.set(key, { value, metadata: options.metadata ?? null }); },
    async list({ prefix }) { return { keys: [...store].filter(([k]) => k.startsWith(prefix)).map(([name, v]) => ({ name, metadata: v.metadata })), list_complete: true }; },
  };
}
// A stand-in model: tags the text between HTML tags so tests can see what changed.
function ai({ fail = () => false } = {}) {
  const calls = [];
  return { calls, async run(model, input) {
    const { segments } = JSON.parse(input.messages[1].content);
    calls.push(segments);
    const translations = segments.map(s => fail(s) ? "" : s.replace(/(^|>)([^<]+)/g, (m, a, t) => a + (/\p{L}/u.test(t) ? `ES[${t}]` : t)));
    return { choices: [{ message: { content: JSON.stringify({ translations }) } }] };
  } };
}
const get = (path, env) => worker.fetch(new Request(`https://rickmark.me${path}`), env);
const post = "/blog/checkra1n-and-the-t2/";

test("translates a post, keeps code and markup, and stores the result", async () => {
  const env = { ASSETS: assets, AI: ai(), TRANSLATIONS: kv() };
  const english = load(await readFile(`_site${post}index.html`, "utf8"));
  const response = await get(`/es${post}`, env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-translation"), "fresh");
  assert.equal(response.headers.get("content-language"), "es");
  const $ = load(await response.text());
  assert.equal($("html").attr("lang"), "es");
  assert.equal($('link[rel="canonical"]').attr("href"), `https://rickmark.me/es${post}`);
  assert.equal($('meta[property="og:locale"]').attr("content"), "es_ES");
  assert.match($("h1").text(), /^ES\[/);
  assert.match($("title").text(), /^ES\[/);
  assert.match($('meta[name="description"]').attr("content"), /^ES\[/);
  assert.deepEqual($("pre").map((_, el) => $(el).text()).get(), english("pre").map((_, el) => english(el).text()).get());
  assert.equal($("script").length, english("script").length);
  const graph = $('script[type="application/ld+json"]').map((_, el) => JSON.parse($(el).text())).get().flatMap(d => d["@graph"] || [d]);
  assert.deepEqual(graph.find(n => n["@type"] === "BreadcrumbList").itemListElement.map(i => i.item), ["https://rickmark.me/es/", "https://rickmark.me/es/blog/", `https://rickmark.me/es${post}`]);
  const article = graph.find(n => n["@type"] === "BlogPosting");
  assert.equal(article.inLanguage, "es");
  assert.equal(article.url, `https://rickmark.me/es${post}`);
  assert.equal(article.translationOfWork["@id"], `https://rickmark.me${post}#article`);
  assert.equal(graph.find(n => n["@type"] === "WebPage").url, `https://rickmark.me/es${post}`);
  assert.equal(graph.find(n => n["@type"] === "Person")["@id"], "https://rickmark.me/about/#person");
  assert.match($('meta[name="robots"]').attr("content"), /^index/);
  assert.equal($(".site-nav a").first().attr("href"), "/es/blog/");
  assert.equal($('link[rel="stylesheet"][href="/assets/style.css"]').length, 1);
  assert.equal($(".translation-notice a").attr("href"), post);
  assert.equal($('.lang-switch a[aria-current]').attr("hreflang"), "es");
  assert.equal($('.lang-switch a[hreflang="en"]').attr("href"), post);
  assert.equal($('link[rel="alternate"][hreflang="de"]').attr("href"), `https://rickmark.me/de${post}`);
  assert.equal(env.TRANSLATIONS.store.get(`page:es:${post}`).metadata.complete, true);

  const calls = env.AI.calls.length;
  const again = await get(`/es${post}`, env);
  assert.equal(again.headers.get("x-translation"), "stored");
  assert.equal(env.AI.calls.length, calls);

  // Another page reuses the stored header and footer translations.
  await get("/es/about/", env);
  const sent = env.AI.calls.slice(calls).flat();
  assert(!sent.some(s => s.includes("Back to top")), "footer translated twice");
});

test("keeps English for segments the model fails on", async () => {
  const env = { ASSETS: assets, AI: ai({ fail: s => s.includes("Research") }), TRANSLATIONS: kv() };
  const response = await get("/de/", env);
  assert.equal(response.headers.get("x-translation"), "partial");
  assert.equal(response.headers.get("x-robots-tag"), null);
  const $ = load(await response.text());
  assert.equal($(".site-nav a").eq(1).text(), "Research");
});

test("redirects aliases, slashless paths and the bare prefix within the language", async () => {
  const env = { ASSETS: assets, AI: ai(), TRANSLATIONS: kv() };
  const redirects = JSON.parse(await readFile("_site/redirects.json", "utf8"));
  const [alias, target] = Object.entries(redirects).find(([, to]) => to.startsWith("https://rickmark.me/"));
  let response = await get(`/fr${alias}`, env);
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), `https://rickmark.me/fr${new URL(target).pathname}`);
  response = await get("/fr/about", env);
  assert.equal(response.headers.get("location"), "https://rickmark.me/fr/about/");
  response = await get("/fr", env);
  assert.equal(response.headers.get("location"), "https://rickmark.me/fr/");
  response = await get("/fr/missing-page/", env);
  assert.equal(response.status, 404);
  response = await get("/fr/sitemap.xml", env);
  assert.equal(response.headers.get("content-type"), "application/xml");
  assert.equal(env.AI.calls.length, 0);
});

test("serves an English page with the notice when translation is not configured", async () => {
  const response = await get("/ja/", { ASSETS: assets });
  assert.equal(response.headers.get("x-translation"), "unavailable");
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.equal(load(await response.text())(".translation-notice").attr("lang"), "ja");
});

test("rejects translations that change markup or add script", () => {
  assert.equal(acceptable('<a href="/x">Hi</a>', "Hola", "html"), null);
  assert.equal(acceptable('<a href="/x">Hi</a>', '<a href="/x" onclick="evil()">Hola</a>', "html"), '<a href="/x">Hola</a>');
  assert.equal(acceptable('<a href="/x">Hi</a>', '<a href="javascript:evil()">Hola</a>', "html"), "<a>Hola</a>");
  assert.equal(acceptable("Hi", "<b>Hola</b>", "text"), null);
  assert.equal(localHref("/assets/x.png", LANGUAGES[0]), null);
  assert.equal(localHref("/llms.txt", LANGUAGES[0]), null);
  assert.equal(localHref("/blog/rss/", LANGUAGES[0]), null);
  assert.equal(localHref("/blog/#top", LANGUAGES[0]), "/es/blog/#top");
});

test("cron pre-translates changed pages within its budget", async () => {
  const env = { ASSETS: assets, AI: ai(), TRANSLATIONS: kv() };
  const first = await warm(env, 3);
  assert.equal(first.length, 3);
  const second = await warm(env, 3);
  assert.equal(second.length, 3);
  assert(!second.some(p => first.includes(p)));
});

test("with the queue bound, a first visit is queued and answered 503 until translated", async () => {
  const sent = [];
  const env = { ASSETS: assets, AI: ai(), TRANSLATIONS: kv(), TRANSLATE_QUEUE: { async send(body) { sent.push(body); } } };
  let response = await get("/pt/about/", env);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("retry-after"), "300");
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.equal(load(await response.text())(".translation-notice").attr("lang"), "pt");
  assert.deepEqual(sent, [{ code: "pt", path: "/about/" }]);
  assert.equal(env.AI.calls.length, 0);

  const acks = [];
  const message = body => ({ body, ack() { acks.push(body.path); }, retry() { throw new Error("retried"); } });
  await consume({ messages: [message(sent[0]), message(sent[0]), message({ code: "xx", path: "/" })] }, env);
  assert.equal(acks.length, 3);
  const calls = env.AI.calls.length;
  assert(calls > 0);
  response = await get("/pt/about/", env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-translation"), "stored");

  // An edited page keeps serving the old translation while the queue refreshes it.
  const stored = env.TRANSLATIONS.store.get("page:pt:/about/");
  stored.metadata = { ...stored.metadata, source: "old" };
  response = await get("/pt/about/", env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-translation"), "updating");
  assert.equal(sent.length, 2);
  await consume({ messages: [message(sent[1])] }, env);
  assert.equal(env.AI.calls.length, calls, "unchanged segments are not re-sent");
  assert.equal((await get("/pt/about/", env)).headers.get("x-translation"), "stored");
});
