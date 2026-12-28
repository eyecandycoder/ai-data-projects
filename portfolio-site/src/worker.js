const MAX_PROMPT = 26000;
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

/** Models answer in slightly different shapes. Return plain text or null. */
export function textOf(reply) {
  const value = reply?.response ?? reply?.choices?.[0]?.message?.content ?? null;
  if (value === null) return null;
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim() || null;
}

async function ask(request, env) {
  // Browsers on this site send their own address. Other sites do not get an answer.
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ code: "forbidden" }, 403);
  const visitor = request.headers.get("cf-connecting-ip") || "unknown";
  if (env.LIMIT && !(await env.LIMIT.limit({ key: visitor })).success) return json({ code: "rate_limited" }, 429);

  const body = await request.json().catch(() => null);
  const prompt = body?.prompt;
  if (typeof prompt !== "string" || !prompt.trim()) return json({ code: "bad_request" }, 400);
  if (prompt.length > MAX_PROMPT) return json({ code: "too_long" }, 413);

  const model = body.tier === "backup" ? env.MODEL_BACKUP : env.MODEL_MAIN;
  try {
    const reply = await env.AI.run(model, {
      messages: [
        { role: "system", content: "Follow the instructions exactly. When asked for JSON, reply with JSON only." },
        { role: "user", content: prompt },
      ],
      max_tokens: 1100,
      temperature: 0.2,
    });
    const text = textOf(reply);
    return text ? json({ text, model }) : json({ code: "empty" }, 502);
  } catch (error) {
    console.error(model, error?.message);
    const used = /neuron|allocation|quota|limit/i.test(error?.message || "");
    return json({ code: used ? "quota" : "upstream" }, used ? 503 : 502);
  }
}

const decode = (s) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;|&#0?39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(+n, 0x10ffff))).replace(/&amp;/g, "&")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const tag = (xml, name) => decode(xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"))?.[1] || "");

export function parseFeed(xml) {
  const source = tag(xml.split(/<item[\s>]/i)[0], "title").slice(0, 60);
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map(([item]) => ({
    title: tag(item, "title"),
    summary: tag(item, "description").slice(0, 1200),
    url: tag(item, "link"),
    date: tag(item, "pubDate"),
    source,
  })).filter((s) => s.title && s.summary && /^https:\/\//.test(s.url));
}

async function news(url, env) {
  const feeds = env.FEEDS[url.searchParams.get("topic")];
  if (!feeds) return json({ code: "bad_request", topics: Object.keys(env.FEEDS) }, 400);
  const parts = await Promise.allSettled(feeds.map(async (feed) => {
    const reply = await fetch(feed, { cf: { cacheTtl: 600, cacheEverything: true }, headers: { "user-agent": "portfolio-news-demo" } });
    if (!reply.ok) throw new Error(`${feed} answered ${reply.status}`);
    return parseFeed(await reply.text());
  }));
  const stories = parts.flatMap((p) => p.value || []).sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 8);
  return stories.length ? json({ stories }, 200, { "cache-control": "public, max-age=300" }) : json({ code: "no_news" }, 502);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/status") return json({ ai: Boolean(env.AI), topics: Object.keys(env.FEEDS || {}) });
    if (url.pathname === "/api/ai" && request.method === "POST") return ask(request, env);
    if (url.pathname === "/api/news" && request.method === "GET") return news(url, env);
    if (url.pathname.startsWith("/api/")) return json({ code: "not_found" }, 404);
    return env.ASSETS.fetch(request);
  },
};
