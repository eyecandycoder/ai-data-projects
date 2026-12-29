/** node evals/run.mjs [first seed] [files per kind] */
import "../public/analysis.js";
import { writeFileSync } from "node:fs";
import { cleanV1, findV1 } from "./baseline.mjs";
import { KINDS, make } from "./scenarios.mjs";

const A = globalThis.Analysis, first = +(process.argv[2] || 1), each = +(process.argv[3] || 5);
const NONE = "no single cause";
const key = (list) => list.map((c) => [...c].sort().join(" + ")).sort().join(" | ") || NONE;
const rows = [], tally = {};
for (const kind of Object.keys(KINDS)) {
  tally[kind] = { files: each, v1_right: 0, v1_unsure: 0, v1_wrong: 0, v2_right: 0, v2_unsure: 0, v2_wrong: 0 };
  for (let i = 0; i < each; i++) {
    const t = make(kind, first + i), table = A.readTable(t.text), m = table.M.find((c) => c.h === "amount"), [a, b] = table.P.slice(-2);
    const got = { v1: key(findV1(cleanV1(table, A.num, m, a, b), table.C, a, b)), v2: key(A.findCauses(A.clean(table, m, a, b).rows, table.C, a, b).map((c) => c.path.map((p) => p.k))) };
    const want = key(t.causes);
    /* missing a cause by saying so is not the same as blaming the wrong thing */
    for (const v of ["v1", "v2"]) tally[kind][`${v}_${got[v] === want ? "right" : got[v] === NONE ? "unsure" : "wrong"}`]++;
    rows.push({ kind, seed: t.seed, want, ...got });
  }
}
const sum = (v) => Object.values(tally).reduce((n, t) => n + t[v], 0);
console.table(tally);
const total = Object.fromEntries(["v1", "v2"].map((v) => [v, { right: sum(v + "_right"), unsure: sum(v + "_unsure"), wrong: sum(v + "_wrong") }]));
console.log(rows.length, "files", JSON.stringify(total));
if (process.argv.includes("--misses")) for (const r of rows) if (r.v2 !== r.want) console.log(`${r.kind} #${r.seed}\n   want ${r.want}\n   v2   ${r.v2}\n   v1   ${r.v1}`);
const save = process.argv.indexOf("--save");
if (save > 0) writeFileSync(process.argv[save + 1], JSON.stringify({ first, files: rows.length, total, tally, rows }, null, 1));
