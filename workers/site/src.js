import { consume, languagePath, serveTranslated, warm } from "./translate.js";

// The fixed destination prevents user-controlled paths becoming external redirects.
export default {
  fetch(request, env) {
    const source = new URL(request.url);
    if (source.hostname !== "blog.rickmark.me") {
      const translated = ["GET", "HEAD"].includes(request.method) && languagePath(source.pathname);
      if (translated) return serveTranslated(request, env, translated.language, translated.path);
      return env.ASSETS.fetch(request);
    }
    const target = new URL("https://rickmark.me");
    target.pathname = source.pathname === "/blog" || source.pathname.startsWith("/blog/")
      ? source.pathname
      : `/blog${source.pathname}`;
    if (target.pathname === "/blog") target.pathname = "/blog/";
    target.search = source.search;
    return new Response(null, {
      status: 301,
      headers: { Location: target.href },
    });
  },
  // Translates pages first requested by readers or crawlers, in the background.
  queue(batch, env) {
    return consume(batch, env);
  },
  // Pre-translates new and changed pages so readers rarely wait for the model.
  async scheduled(controller, env, ctx) {
    const done = await warm(env);
    if (done.length) console.log(`Translated ${done.join(", ")}`);
  },
};
