import assert from "node:assert/strict";
import test from "node:test";
import worker, { parseFeed, textOf } from "../src/worker.js";

const FEED = `<rss><channel><title><![CDATA[Test News]]></title><item><title>A &amp; B win</title><description><![CDATA[<p>They won 3 prizes.</p>]]></description><link>https://e.com/1</link><pubDate>Mon, 28 Dec 2026 08:00:00 GMT</pubDate></item><item><title>x</title><description>y</description><link>javascript:alert(1)</link></item></channel></rss>`;
const env = (over = {}) => ({
  MODEL_MAIN: "main", MODEL_BACKUP: "backup", FEEDS: { Technology: ["https://feed"] },
  AI: { run: async (model, o) => ({ response: `${model}:${o.messages.at(-1).content}` }) }, ...over,
});
const post = (body, e = env(), origin = "https://site.dev") =>
  worker.fetch(new Request("https://site.dev/api/ai", { method: "POST", headers: { origin }, body: JSON.stringify(body) }), e);

test("answers and picks the backup model", async () => {
  assert.equal((await (await post({ prompt: "hi" })).json()).text, "main:hi");
  assert.equal((await (await post({ prompt: "hi", tier: "backup" })).json()).text, "backup:hi");
});
test("refuses other sites, long text and floods", async () => {
  assert.equal((await post({ prompt: "hi" }, env(), "https://evil.dev")).status, 403);
  assert.equal((await post({ prompt: "x".repeat(26001) })).status, 413);
  assert.equal((await post({ prompt: "hi" }, env({ LIMIT: { limit: async () => ({ success: false }) } }))).status, 429);
});
test("reports the daily limit without leaking details", async () => {
  const r = await post({ prompt: "hi" }, env({ AI: { run: async () => { throw new Error("daily free allocation of neurons used"); } } }));
  assert.deepEqual([r.status, await r.json()], [503, { code: "quota" }]);
});
test("reads model reply shapes", () => {
  assert.equal(textOf({ response: { a: 1 } }), '{"a":1}');
  assert.equal(textOf({ choices: [{ message: { content: "<think>x</think>ok" } }] }), "ok");
  assert.equal(textOf({}), null);
});
test("parses feeds and drops unsafe links", () => {
  const s = parseFeed(FEED);
  assert.equal(s.length, 1);
  assert.deepEqual([s[0].title, s[0].summary, s[0].source], ["A & B win", "They won 3 prizes.", "Test News"]);
});
test("serves news for known topics only", async () => {
  const old = globalThis.fetch;
  globalThis.fetch = async () => new Response(FEED);
  const get = (t) => worker.fetch(new Request("https://site.dev/api/news?topic=" + t), env());
  assert.equal((await (await get("Technology")).json()).stories.length, 1);
  assert.equal((await get("Nope")).status, 400);
  globalThis.fetch = old;
});
