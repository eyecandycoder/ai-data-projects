/* Finds what caused a number to change between two months. No page code here, so it can be tested. */
globalThis.Analysis = (() => {
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const csv=t=>{t=t.replace(/^\ufeff/,'');const h=t.split('\n',1)[0],D=[',',';','\t','|'].sort((a,b)=>h.split(b).length-h.split(a).length)[0],R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===D){r.push(c.trim());c=''}else if(x==='\n'){r.push(c.trim());c='';if(r.some(v=>v))R.push(r);r=[]}else if(x!=='\r')c+=x}r.push(c.trim());if(r.some(v=>v))R.push(r);return R};
const num=v=>{const x=String(v).replace(/[₹$€£,\s]/g,'').replace(/^rs\.?/i,'');return x!==''&&/^-?\d*\.?\d+$/.test(x)?+x:null};
const mk=(y,m)=>m>=1&&m<=12?`${y}-${String(m).padStart(2,'0')}`:null;
const dates=V=>{const s=V.map(v=>v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/)).filter(Boolean),us=s.some(m=>+m[2]>12)&&!s.some(m=>+m[1]>12);return v=>{let m;if(m=v.match(/^(\d{4})[-\/](\d{1,2})/))return mk(m[1],+m[2]);if(m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))return mk(m[3].length===2?'20'+m[3]:m[3],us?+m[1]:+m[2]);if(m=v.match(/([A-Za-z]{3})[a-z]*[ ,-]+(?:\d{1,2}[ ,-]+)?(\d{4})/))return mk(m[2],MON.findIndex(x=>x.toLowerCase()===m[1].toLowerCase())+1);return null}};
const pm=k=>MON[+k.slice(5)-1]+' '+k.slice(0,4),fmt=n=>(Math.round(n*100)/100).toLocaleString('en-IN');

/** Read a CSV and work out which columns are the date, the numbers and the groups. */
const readTable = (text) => {
  const R = csv(text), H = R.shift();
  if (!H || H.length < 2 || R.length < 4) throw Error("This does not look like a CSV with a header row.");
  if (R.length > 150000) throw Error("This file is too large. Please use up to 150,000 rows.");
  const col=H.map((h,i)=>{const V=R.map(r=>r[i]||''),F=V.filter(v=>v),n=F.filter(v=>num(v)!=null).length/(F.length||1),d=dates(F),t=F.filter(v=>d(v)).length/(F.length||1),u=new Set(F).size;return{h:h||'Column '+(i+1),i,num:n>.9,date:t>.9&&n<.9?d:null,u,id:/(^|[_ ])(id|no|number|code)$/i.test(h)||u>F.length*.95&&n<.9}});
  const D = col.find((c) => c.date);
  if (!D) throw Error("No date column was found. Use dates like 2025-06-30 or 30/06/2025.");
  const P = [...new Set(R.map((r) => D.date(r[D.i] || "")).filter(Boolean))].sort();
  if (P.length < 2) throw Error("The dates cover only one month. At least two are needed.");
  const M = col.filter((c) => c.num && !c.id && c.u > 2), C = col.filter((c) => c !== D && !c.id && !M.includes(c) && c.u > 1 && c.u <= 60);
  if (!C.length) throw Error("No columns to compare were found, such as city or product.");
  return { R, H, D, P, M, C };
};

/** Drop repeated and unusable rows, and treat "pune" and "Pune" as the same value. */
const clean = ({ R, D, C }, measure, a, b) => {
  const seen = new Set(), rows = [];
  let dup = 0, miss = 0, bad = 0;
  const names = C.map((c) => {
    const forms = new Map();
    for (const r of R) { const v = r[c.i] || "", k = v.toLowerCase().replace(/\s+/g, " "), f = forms.get(k) || forms.set(k, new Map()).get(k); f.set(v, (f.get(v) || 0) + 1); }
    return new Map([...forms].map(([k, f]) => [k, [...f].sort((x, y) => y[1] - x[1])[0][0]]));
  });
  for (const r of R) {
    const k = r.join("\u0001");
    if (seen.has(k)) { dup++; continue; }
    seen.add(k);
    const p = D.date(r[D.i] || "");
    if (!p) { bad++; continue; }
    const v = measure ? num(r[measure.i] || "") : 1;
    if (v == null) { miss++; continue; }
    if (p !== a && p !== b) continue;
    const t = [...r];
    C.forEach((c, i) => { t[c.i] = names[i].get((r[c.i] || "").toLowerCase().replace(/\s+/g, " ")) || "(empty)"; });
    rows.push({ r: t, p, v });
  }
  return { rows, dup, miss, bad };
};

const split = (rows, c, a) => {
  const g = new Map();
  for (const x of rows) { const k = x.r[c.i] || "(empty)", o = g.get(k) || [0, 0]; o[x.p === a ? 0 : 1] += x.v; g.set(k, o); }
  return [...g].map(([k, [A, B]]) => ({ k, A, B, d: B - A })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
};

/** How surprising it is that a and b split differently from c and d. */
const gTest = (a, b, c, d) => {
  const n = a + b + c + d, part = (x, e) => (x > 0 ? x * Math.log(x / e) : 0);
  return 2 * (part(a, ((a + b) * (a + c)) / n) + part(b, ((a + b) * (b + d)) / n) + part(c, ((c + d) * (a + c)) / n) + part(d, ((c + d) * (b + d)) / n));
};

/**
 * Compare every group (up to three columns deep) with everything outside it.
 * A group is a cause when its change differs from the rest by far more than normal variation.
 * Then set that group aside and look again, so a second cause can be found.
 */
const findCauses = (rows, C, a, b, { most = 2, strict = 2, simpler = 2 } = {}) => {
  const sets = [];
  C.forEach((x, i) => { sets.push([x]); C.slice(i + 1).forEach((y, j) => { sets.push([x, y]); C.slice(i + j + 2).forEach((z) => sets.push([x, y, z])); }); });
  const found = [];
  let left = rows;
  while (found.length < most) {
    const all = [0, 0, 0, 0], groups = [];
    for (const x of left) { const s = x.p === a ? 0 : 1; all[s] += x.v; all[s + 2] += x.v * x.v; }
    for (const set of sets) {
      const g = new Map();
      for (const x of left) {
        const k = set.map((c) => x.r[c.i]).join("\u0001"), s = x.p === a ? 0 : 1;
        let o = g.get(k);
        if (!o) g.set(k, (o = { set, values: set.map((c) => x.r[c.i]), t: [0, 0, 0, 0], n: 0 }));
        o.t[s] += x.v; o.t[s + 2] += x.v * x.v; o.n++;
      }
      groups.push(...g.values());
    }
    const need = 2 * Math.log(groups.length || 1) + strict;
    let best = null;
    for (const o of groups) {
      const [A, B, AA, BB] = o.t, rA = all[0] - A, rB = all[1] - B;
      if (o.n < 8 || rA <= 0 || rB <= 0) continue;
      const ratio = rB / rA, expected = A * ratio;
      /* likelihood-ratio test on "how many typical sales" each side holds, so big orders do not count twice */
      const unit = (AA + BB) / (A + B || 1), unitRest = (all[2] - AA + all[3] - BB) / (rA + rB);
      const z2 = gTest(A / unit, B / unit, rA / unitRest, rB / unitRest), score = z2 - simpler * (o.set.length - 1);
      if (z2 > need && (!best || score > best.score)) best = { score, z2, A, B, d: B - A, expected, set: o.set, values: o.values };
    }
    if (!best) break;
    found.push({ path: best.set.map((c, i) => ({ c, k: best.values[i] })), A: best.A, B: best.B, d: best.d, expected: best.expected, strength: Math.sqrt(best.z2) });
    left = left.filter((x) => !best.set.every((c, i) => x.r[c.i] === best.values[i]));
  }
  return found;
};
return { csv, num, dates, pm, fmt, readTable, clean, split, findCauses };
})();
