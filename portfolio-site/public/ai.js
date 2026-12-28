/* Connects the tools to this site's own server. */
window.siteAI = (() => {
  const post = async (prompt, tier, signal) => {
    let reply;
    try {
      reply = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt, tier }), signal });
    } catch (e) {
      throw { code: "offline" };
    }
    const body = await reply.json().catch(() => ({}));
    if (!reply.ok) throw { code: body.code || "upstream" };
    return body.text;
  };
  const tierOf = (o) => (o?.modelTier === "quick" ? "backup" : "main");
  const ask = async (prompt, options) => {
    const text = await post(prompt, tierOf(options), options?.signal);
    options?.onText?.({ text, delta: text });
    return { text };
  };
  ask.json = async (prompt, options) => {
    const text = await post(prompt, tierOf(options), options?.signal);
    const tries = [text, text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1], text.slice(text.search(/[[{]/), Math.max(text.lastIndexOf("}"), text.lastIndexOf("]")) + 1)];
    for (const t of tries) try { return JSON.parse(t); } catch (e) { /* try the next form */ }
    throw { code: "bad_reply" };
  };
  return {
    async connect() {
      try {
        const reply = await fetch("/api/status");
        return reply.ok && (await reply.json()).ai ? ask : null;
      } catch (e) {
        return null;
      }
    },
    async news(topic) {
      const reply = await fetch("/api/news?topic=" + encodeURIComponent(topic));
      if (!reply.ok) throw { code: "no_news" };
      return (await reply.json()).stories;
    },
  };
})();
