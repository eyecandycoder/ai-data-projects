import assert from "node:assert/strict";
import test from "node:test";
import "../public/analysis.js";
import { make } from "../evals/scenarios.mjs";
const A = globalThis.Analysis;
const run = (text) => { const t = A.readTable(text), m = t.M.find((c) => c.h === "amount"), [a, b] = t.P.slice(-2), x = A.clean(t, m, a, b); return { x, causes: A.findCauses(x.rows, t.C, a, b).map((c) => c.path.map((p) => p.k)) }; };

test("names a city that disappears", () => { const f = make("gone", 1); assert.deepEqual(run(f.text).causes, f.causes); });
test("does not invent a cause", () => assert.deepEqual(run(make("nothing", 1).text).causes, []));
test("merges spellings and drops repeats", () => {
  const { x } = run("id_no,date,city,amount\n1,2025-01-02,Pune,100\n1,2025-01-02,Pune,100\n2,2025-01-03,pune,200\n3,2025-02-03,Delhi,300\n4,2025-02-04,Pune,");
  assert.equal(x.dup, 1); assert.equal(x.miss, 1);
  assert.deepEqual([...new Set(x.rows.map((r) => r.r[2]))], ["Pune", "Delhi"]);
});
