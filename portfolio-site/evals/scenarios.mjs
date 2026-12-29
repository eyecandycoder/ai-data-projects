/** Makes sales files where the cause of the change is planted, so the right answer is known. */
const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SHOPS = [
  { city: ["Pune", "Delhi", "Jaipur", "Kochi", "Indore"], channel: ["App", "Store", "Phone"], product: ["Snacks", "Drinks", "Bakery", "Dairy"] },
  { region: ["North", "South", "East", "West"], plan: ["Basic", "Plus", "Family", "Student"], source: ["Search", "Referral", "Partner"] },
  { branch: ["Noida", "Meerut", "Agra", "Lucknow", "Kanpur", "Bareilly"], service: ["Repair", "Install", "Checkup"], customer: ["New", "Returning"], payment: ["UPI", "Card", "Cash"] },
];
export const KINDS = {
  one_fall: "One value falls",
  one_rise: "One value rises",
  gone: "One value disappears",
  two_way: "A pair falls, such as one city on one channel",
  three_way: "A set of three falls together",
  messy: "A pair falls, in a file with repeats, blanks and mixed spelling",
  hidden: "One value falls while everything else grows",
  two_causes: "Two separate causes",
  everyone: "Everything falls equally, so no single cause",
  nothing: "Only normal ups and downs, so no cause",
};
export const make = (kind, seed) => {
  const R = random(seed * 7919 + Object.keys(KINDS).indexOf(kind) * 104729), pick = (a) => a[Math.floor(R() * a.length)], between = (a, b) => a + R() * (b - a);
  const shop = SHOPS[Math.floor(R() * SHOPS.length)], cols = Object.keys(shop), perMonth = Math.round(between(220, 520));
  const weight = cols.map((c) => shop[c].map(() => between(0.6, 1.8))), total = weight.map((w) => w.reduce((a, b) => a + b));
  const draw = (i) => { let x = R() * total[i]; for (let j = 0; j < weight[i].length; j++) if ((x -= weight[i][j]) <= 0) return shop[cols[i]][j]; return shop[cols[i]].at(-1); };
  const share = (seg) => Object.entries(seg).reduce((p, [i, v]) => p * weight[i][shop[cols[i]].indexOf(v)] / total[i], 1);
  const segment = (n, least) => { for (let k = 0; ; k++) { const at = cols.map((_, i) => i).sort(() => R() - 0.5).slice(0, n), seg = Object.fromEntries(at.map((i) => [i, pick(shop[cols[i]])])); if (share(seg) >= least || k > 400) return seg; } };
  const inside = (row, seg) => Object.entries(seg).every(([i, v]) => row[i] === v);
  const size = { two_way: 2, three_way: 3, messy: 2 }[kind] || 1, least = { 1: 0.14, 2: 0.07, 3: 0.045 }[size];
  let causes = ["everyone", "nothing"].includes(kind) ? [] : [segment(size, least)];
  if (kind === "two_causes") { let other; do other = segment(1, least); while (JSON.stringify(other) === JSON.stringify(causes[0])); causes.push(other); }
  const keep = kind === "gone" ? 0 : between(0.12, 0.45), grow = between(1.8, 2.6), rest = kind === "everyone" ? between(0.6, 0.75) : kind === "hidden" ? between(1.12, 1.25) : 1, cheaper = kind === "one_fall" && R() < 0.5;
  const lines = [["order_id", "date", ...cols, "amount"].join(",")];
  let id = 1000;
  const add = (month, row, factor) => {
    const amount = Math.max(20, Math.round(300 * Math.exp((R() + R() + R() - 1.5) * 1.1) * factor)), day = String(1 + Math.floor(R() * 28)).padStart(2, "0"), mess = kind === "messy";
    const date = mess ? `${day}/${String(month).padStart(2, "0")}/2025` : `2025-${String(month).padStart(2, "0")}-${day}`;
    const text = row.map((v) => (mess && R() < 0.15 ? pick([v.toLowerCase(), v.toUpperCase(), v + " "]) : v));
    const line = [++id, date, ...text, mess && R() < 0.02 ? "" : mess ? `"₹${amount.toLocaleString("en-IN")}"` : amount].join(",");
    lines.push(line); if (mess && R() < 0.03) lines.push(line);
  };
  for (let month = 1; month <= 3; month++) {
    const last = month === 3, n = Math.round(perMonth * between(0.97, 1.03) * (last ? rest : 1));
    for (let k = 0; k < n; k++) {
      const row = cols.map((_, i) => draw(i)), hit = last && causes.some((c) => inside(row, c));
      if (!hit) { add(month, row, 1); continue; }
      if (kind === "one_rise") { add(month, row, 1); if (R() < grow - 1) add(month, row, 1); if (grow > 2 && R() < grow - 2) add(month, row, 1); }
      else if (cheaper) add(month, row, keep);
      else if (R() < keep) add(month, row, 1);
    }
  }
  return { kind, seed, text: lines.join("\n"), causes: causes.map((c) => Object.values(c)) };
};
