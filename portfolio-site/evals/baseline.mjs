/** Version 1: keep following the value that moved more than its share. */
const split = (rows, c, a) => {
  const g = new Map();
  for (const x of rows) { const k = x.r[c.i] || "(empty)", o = g.get(k) || [0, 0]; o[x.p === a ? 0 : 1] += x.v; g.set(k, o); }
  return [...g].map(([k, [A, B]]) => ({ k, A, B, d: B - A }));
};
const lead = (L, A, T) => L.filter((x) => x.d * T > 0).map((x) => ({ ...x, x: Math.abs(x.d - (A ? x.A / A : 0) * T) })).sort((p, q) => q.x - p.x)[0];
export const findV1 = (rows, C, a, b) => {
  const sum = (p) => rows.filter((x) => x.p === p).reduce((t, x) => t + x.v, 0);
  let path = [], Y = rows, left = [...C], pa = sum(a), pt = sum(b) - pa;
  while (pt && left.length && path.length < 3) {
    const best = left.map((c) => ({ c, t: lead(split(Y, c, a), pa, pt) })).filter((z) => z.t && z.t.x >= Math.abs(pt) * 0.25).sort((x, y) => y.t.x - x.t.x)[0];
    if (!best || (path.length && Math.abs(best.t.d) < Math.abs(pt) * 0.6)) break;
    path.push(best); Y = Y.filter((x) => (x.r[best.c.i] || "(empty)") === best.t.k); pa = best.t.A; pt = best.t.d; left = left.filter((c) => c !== best.c);
  }
  return path.length ? [path.map((z) => z.t.k)] : [];
};
/** Version 1 did not merge different spellings of a value. */
export const cleanV1 = ({ R, D }, num, m, a, b) => {
  const seen = new Set(), rows = [];
  for (const r of R) { const k = r.join("\u0001"); if (seen.has(k)) continue; seen.add(k); const p = D.date(r[D.i] || ""), v = num(r[m.i] || ""); if (v != null && (p === a || p === b)) rows.push({ r, p, v }); }
  return rows;
};
