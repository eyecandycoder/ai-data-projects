/* Animated artwork for the seven projects. Any element with data-art="name" gets its picture. */
(() => {
  const C = "#3fe6ff", V = "#8f80ff", P = "#ff3fa4", I = "#dfe6ff", D = "#0a1030", M = "#18225c", L = "#3a478f";
  const T = 5; // seconds in one loop
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const bar = (x, y, w, h = 5, c = L, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}" ${extra}/>`;
  const card = (x, y, w, h, stroke = L, fill = "#0d1540") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const typed = (i, x, y, w, h, c) => bar(x, y, w, h, c, `class="a-type" style="--i:${i}"`);
  /* a glowing dot that follows a path */
  const dot = (path, { d = 2.4, at = 0, c = C, r = 3.6, points = "0;1", times = "0;1" } = {}) =>
    `<g><circle r="${r * 2.6}" fill="${c}" opacity=".22"/><circle r="${r}" fill="${c}"/><animateMotion path="${path}" dur="${d}s" begin="-${at}s" repeatCount="indefinite" calcMode="linear" keyPoints="${points}" keyTimes="${times}"/></g>`;
  const change = (name, values, times, d = T) => `<animate attributeName="${name}" values="${values}" keyTimes="${times}" dur="${d}s" repeatCount="indefinite"/>`;
  const iso = (x, y, a, b, z) => [x + (a - b) * 0.866, y + (a + b) * 0.5 - z];
  const face = (pts, fill, extra = "") => `<polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ")}" fill="${fill}" ${extra}/>`;
  const block = (x, y, a, b, w, d, z, h, top, left, right, inner = "") => {
    const q = (i, j, k) => iso(x, y, a + i * w, b + j * d, z + k * h);
    return `<g>${face([q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)], left)}${face([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], right)}${face([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], top)}${inner}</g>`;
  };
  const frame = (id, glow, body, gx = 50) => `<svg viewBox="0 0 480 220" aria-hidden="true"><defs>
    <radialGradient id="${id}g" cx="${gx}%" cy="48%" r="60%"><stop stop-color="${glow}" stop-opacity=".34"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${C}"/><stop offset=".55" stop-color="${V}"/><stop offset="1" stop-color="${P}"/></linearGradient>
    <pattern id="${id}p" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1" fill="#33408c"/></pattern></defs>
    <rect width="480" height="220" fill="${D}"/><rect width="480" height="220" fill="url(#${id}p)" opacity=".7"/><rect width="480" height="220" fill="url(#${id}g)"/>${body}</svg>`;

  const draw = {
    gateway(id) {
      const ins = [57, 110, 163].map((y) => `M112 ${y}C158 ${y} 156 110 200 110`), outs = [46, 110, 174].map((y) => `M262 110C312 110 306 ${y} 356 ${y}`);
      const wire = (p, c, extra = "") => `<path d="${p}" fill="none" stroke="${c}" stroke-width="2" ${extra}/>`;
      return frame(id, V, `${ins.map((p) => wire(p, L)).join("")}${wire(outs[0], P, 'stroke-dasharray="5 6" opacity=".75"')}${wire(outs[1], C)}${wire(outs[2], L)}
        ${[40, 93, 146].map((y, i) => `${card(24, y, 88, 34)}<circle cx="40" cy="${y + 17}" r="6" fill="${[C, V, P][i]}"/>${i === 1 ? list(5, (k) => `<circle cx="${58 + k * 9}" cy="${y + 17}" r="3" fill="${P}"/>`) : bar(54, y + 10, 46) + bar(54, y + 20, 30)}`).join("")}
        ${ins.map((p, i) => dot(p, { d: 2.5, at: i * 0.8, c: V, r: 3 })).join("")}
        <circle class="a-turn" cx="231" cy="110" r="47" fill="none" stroke="url(#${id}h)" stroke-width="2.5" stroke-dasharray="60 14 8 14"/>
        <path d="M231 76l30 11v23c0 18-13 30-30 37-17-7-30-19-30-37V87z" fill="${M}" stroke="${C}" stroke-width="2"/><path class="a-beat" d="M218 111l9 10 18-21" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        ${[26, 90, 154].map((y, i) => `${card(356, y, 98, 40, [P, C, L][i])}${bar(370, y + 12, 44, 5, [P, C, V][i])}${bar(370, y + 23, 30)}${i ? `<circle class="a-blink" cx="438" cy="${y + 20}" r="5" fill="${i === 1 ? C : V}"/>` : `<path d="M432 ${y + 14}l12 12m0-12-12 12" stroke="${P}" stroke-width="3" stroke-linecap="round"/>`}`).join("")}
        ${dot(outs[0], { d: T, c: P, r: 4, points: "0;.86;0;0", times: "0;.24;.46;1" })}${dot(outs[1], { d: T, c: C, r: 5, points: "0;0;1;1", times: "0;.48;.76;1" })}`, 48);
    },
    rag(id) {
      const link = "M196 118C240 118 244 84 290 84";
      return frame(id, C, `<g transform="rotate(-5 122 112)">${card(62, 26, 128, 172, L, "#0b1236")}</g>${card(58, 22, 136, 176, V)}
        ${bar(74, 38, 62, 8, V)}${list(11, (i) => (i === 5 || i === 6 ? "" : bar(74, 58 + i * 12, [96, 104, 82, 100, 60, 0, 0, 92, 104, 76, 50][i])))}
        <rect class="a-beat" x="68" y="112" width="116" height="29" rx="5" fill="${C}" opacity=".2"/>${bar(74, 118, 102, 6, C)}${bar(74, 130, 78, 6, C)}
        <g><rect x="50" y="0" width="152" height="26" fill="url(#${id}s)"/><rect x="50" y="24" width="152" height="2" fill="${C}"/><animateTransform attributeName="transform" type="translate" values="0 10;0 170;0 10" dur="${T}s" repeatCount="indefinite"/></g>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${C}" stop-opacity="0"/><stop offset="1" stop-color="${C}" stop-opacity=".35"/></linearGradient>
        <path d="${link}" fill="none" stroke="${C}" stroke-width="2" stroke-dasharray="4 5"/>${dot(link, { d: 1.9 })}${dot(link, { d: 1.9, at: 0.95, c: P, r: 3 })}
        <path d="M300 40h138a12 12 0 0 1 12 12v66a12 12 0 0 1-12 12H330l-18 18v-18h-12a12 12 0 0 1-12-12V52a12 12 0 0 1 12-12z" fill="${M}" stroke="url(#${id}h)" stroke-width="2"/>
        ${typed(1, 306, 60, 124, 7, I)}${typed(2, 306, 76, 104, 7, I)}${typed(3, 306, 92, 70, 7, I)}<g class="a-pop"><rect x="306" y="106" width="30" height="16" rx="8" fill="${C}"/><text x="321" y="118" font-size="12" font-weight="700" text-anchor="middle" fill="#050818" font-family="Inter,sans-serif">1</text></g>
        ${[[352, 172], [388, 186], [424, 166], [404, 200], [366, 198]].map(([x, y], i, a) => `<path d="M${x} ${y}L${a[(i + 1) % 5]}" stroke="${L}"/><circle class="a-blink" style="--i:${i}" cx="${x}" cy="${y}" r="4.5" fill="${[C, V, P, V, C][i]}"/>`).join("")}`, 28);
    },
    agents(id) {
      const hub = [346, 110], sat = [[346, 34], [424, 84], [398, 176], [294, 176], [268, 84]], h = [62, 78, 70, 96, 112];
      const beam = "M196 150C226 150 240 110 300 110";
      return frame(id, P, `${list(5, (i) => `<rect x="${32 + i * 28}" y="${184 - h[i]}" width="20" height="${h[i]}" rx="3" fill="${i % 2 ? V : "#5b6be8"}"/><rect x="${32 + i * 28}" y="${184 - h[i]}" width="20" height="4" rx="2" fill="${I}"/>`)}
        <rect x="172" y="72" width="20" height="112" rx="3" fill="none" stroke="${P}" stroke-dasharray="4 4" opacity=".6"/><rect x="172" width="20" rx="3" fill="${P}">${change("y", "72;134;134;72", "0;.18;.92;1")}${change("height", "112;50;50;112", "0;.18;.92;1")}</rect>
        <path d="M24 185h176" stroke="${L}" stroke-width="2"/><path class="a-draw" d="M42 118l28-16 28 8 28-26 28-16 26 62" pathLength="100" fill="none" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="${beam}" fill="none" stroke="${P}" stroke-width="2" stroke-dasharray="4 5"/>${dot(beam, { d: 1.7, c: P })}
        ${sat.map((s, i) => `<path d="M${hub}L${s}" stroke="${V}" stroke-width="2"/>${dot(`M${i % 2 ? hub : s}L${i % 2 ? s : hub}`, { d: 1.6, at: i * 0.35, r: 3 })}`).join("")}
        <circle class="a-turn" cx="346" cy="110" r="52" fill="none" stroke="url(#${id}h)" stroke-width="2" stroke-dasharray="40 10 6 10"/>
        ${sat.map((s, i) => `<circle class="a-ring" style="--i:${i}" cx="${s[0]}" cy="${s[1]}" r="21" fill="none" stroke="${C}" stroke-width="2"/><circle cx="${s[0]}" cy="${s[1]}" r="19" fill="${M}" stroke="${C}" stroke-width="2"/><rect x="${s[0] - 9}" y="${s[1] - 7}" width="18" height="13" rx="4" fill="${I}"/><circle cx="${s[0] - 4}" cy="${s[1] - 1}" r="2.2" fill="${D}"/><circle cx="${s[0] + 4}" cy="${s[1] - 1}" r="2.2" fill="${D}"/><path d="M${s[0]} ${s[1] - 7}v-5" stroke="${I}" stroke-width="2"/>`).join("")}
        <path d="M346 82l25 14v28l-25 14-25-14V96z" fill="${P}"/><path class="a-beat" d="M335 110l8 9 15-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, 72);
    },
    quality(id) {
      const bad = { "1,1": 0, "4,0": 1, "2,3": 2, "5,2": 3, "0,2": 4 }, cells = [];
      for (let a = 0; a < 7; a++) for (let b = 0; b < 4; b++) {
        const k = bad[a + "," + b];
        if (k === undefined) cells.push(block(208, 48, a * 30, b * 30, 24, 24, 0, 9, "#3c4cc0", "#1c2668", "#263383"));
        else {
          const when = (0.12 + (a / 7) * 0.5).toFixed(2), next = (+when + 0.04).toFixed(2);
          cells.push(`<g>${block(208, 48, a * 30, b * 30, 24, 24, 0, 26, P, "#8f1c5c", "#bd2a7c").replace(`fill="${P}" />`, `fill="${P}">${change("fill", `${P};${P};${C};${C};${P}`, `0;${when};${next};.94;1`)}</polygon>`).replace('fill="#8f1c5c" />', `fill="#8f1c5c">${change("fill", "#8f1c5c;#8f1c5c;#146c8c;#146c8c;#8f1c5c", `0;${when};${next};.94;1`)}</polygon>`).replace('fill="#bd2a7c" />', `fill="#bd2a7c">${change("fill", "#bd2a7c;#bd2a7c;#1b93b8;#1b93b8;#bd2a7c", `0;${when};${next};.94;1`)}</polygon>`)}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 14;0 14;0 0" keyTimes="0;${when};${(+when + 0.08).toFixed(2)};.94;1" dur="${T}s" repeatCount="indefinite"/></g>`);
        }
      }
      const s = [iso(208, 48, -6, -10, 0), iso(208, 48, -6, 124, 0), iso(208, 48, -6, 124, 58), iso(208, 48, -6, -10, 58)], end = [220 * 0.866, 110];
      return frame(id, C, `${cells.join("")}<g>${face(s, C, 'opacity=".2"')}<path d="M${s[2]}L${s[3]}" stroke="${C}" stroke-width="3"/><path d="M${s[0]}L${s[1]}" stroke="${C}" stroke-width="2"/><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${end};${end};0 0" keyTimes="0;.08;.64;.94;1" dur="${T}s" repeatCount="indefinite"/></g>
        <g class="a-pop"><circle cx="424" cy="48" r="24" fill="${M}" stroke="${C}" stroke-width="2.5"/><path d="M413 48l8 9 15-18" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    },
    model(id) {
      const slab = (x, y, n, w, top, left, right) => list(n, (i) => block(x, y, 0, 0, w, w, i * 15, 9, i === n - 1 ? top : `${top}`, left, right));
      const mid = [240, 122], out = [[84, 62], [396, 62], [84, 172], [396, 172]];
      const path = (o) => `M${o}C${(o[0] + mid[0]) / 2} ${o[1]} ${(o[0] + mid[0]) / 2} ${mid[1]} ${mid}`;
      return frame(id, V, `${out.map((o) => `<path d="${path(o)}" fill="none" stroke="${V}" stroke-width="2.5"/>`).join("")}${out.map((o, i) => dot(path(o), { d: 2.2, at: i * 0.55, c: i % 2 ? P : C })).join("")}
        ${out.map((o, i) => `<g class="a-float" style="--i:${i}">${slab(o[0], o[1] - 14, 3, 44, V, "#3a2f9c", "#5447c9")}</g>`).join("")}
        <ellipse class="a-beat" cx="240" cy="146" rx="92" ry="44" fill="none" stroke="${C}" stroke-width="2" opacity=".5"/>
        <g class="a-float" style="--i:2">${slab(240, 86, 5, 72, C, "#12708f", "#1c9dc4")}${list(3, (i) => { const a = iso(240, 86, 12, 14 + i * 18, 69), b = iso(240, 86, 58 - i * 12, 14 + i * 18, 69); return `<path d="M${a}L${b}" stroke="#063447" stroke-width="4" stroke-linecap="round"/>`; })}</g>`);
    },
    etl(id) {
      const pipe = "M150 110H352", gear = (x, c, i) => `<g transform="translate(${x} 110)"><g class="a-gear" style="--i:${i}">${list(8, (k) => `<rect x="-4.5" y="-29" width="9" height="11" rx="2" fill="${c}" transform="rotate(${k * 45})"/>`)}<circle r="21" fill="${M}" stroke="${c}" stroke-width="5"/></g><circle r="6" fill="${c}"/></g>`;
      return frame(id, C, `<path d="${pipe}" stroke="#141d52" stroke-width="26"/><path d="M150 97H352M150 123H352" stroke="${L}" stroke-width="2"/>
        ${list(5, (i) => `<g><rect x="-6" y="-6" width="12" height="12" rx="2" fill="${P}">${change("fill", `${P};${V};${C};${C}`, "0;.35;.65;1", 3)}<animateTransform attributeName="transform" type="rotate" values="${20 + i * 17};${10 + i * 6};0;0" keyTimes="0;.35;.7;1" dur="3s" begin="-${i * 0.6}s" repeatCount="indefinite"/></rect><animateMotion path="M150 ${106 + (i % 3) * 5}C250 110 280 110 352 110" dur="3s" begin="-${i * 0.6}s" repeatCount="indefinite"/></g>`)}
        ${gear(198, P, 0)}${gear(251, V, 1)}${gear(304, C, 0)}
        <path d="M34 52h104a12 12 0 0 1 12 12v78a12 12 0 0 1-12 12H66l-18 18v-18H34a12 12 0 0 1-12-12V64a12 12 0 0 1 12-12z" fill="${M}" stroke="${P}" stroke-width="2"/>${typed(0, 38, 72, 92, 8, I)}${typed(1, 38, 90, 72, 8, I)}${typed(2, 38, 108, 84, 8, I)}<rect class="a-blink" x="38" y="124" width="4" height="15" fill="${P}"/>
        ${card(352, 34, 108, 152, C, "#070c28")}<circle cx="366" cy="47" r="3.5" fill="${P}"/><circle cx="377" cy="47" r="3.5" fill="${V}"/><circle cx="388" cy="47" r="3.5" fill="${C}"/>
        ${[[0, 40, P], [0, 74, I], [12, 60, C], [12, 72, V], [12, 40, V], [0, 54, I], [12, 64, C], [0, 30, P]].map(([x, w, c], i) => typed(i + 2, 366 + x, 64 + i * 14, w, 6, c)).join("")}`);
    },
    social(id) {
      const feed = ["M196 74C232 74 240 100 276 100", "M196 146C232 146 240 120 276 120"];
      const post = (y, a, b) => `<g transform="translate(0 ${y})"><circle cx="294" cy="16" r="7" fill="${a}"/>${bar(306, 13, 40, 6, L)}<rect x="284" y="30" width="96" height="92" rx="6" fill="${a}"/><path d="M284 104l28-32 22 22 16-14 30 30v6a6 6 0 0 1-6 6h-84a6 6 0 0 1-6-6z" fill="${b}"/><circle cx="358" cy="52" r="10" fill="#fff" opacity=".9"/>${bar(294, 42, 40, 7, "#fff")}${bar(294, 54, 28, 7, "#fff")}<path d="M296 144l-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill="${P}"/>${bar(312, 134, 56, 5, L)}</g>`;
      const heart = (x, i, c) => `<path class="a-rise" style="--i:${i}" d="M${x} 176l-11-11a7 7 0 0 1 11-9 7 7 0 0 1 11 9z" fill="${c}"/>`;
      return frame(id, P, `<g transform="rotate(-6 110 74)">${card(36, 32, 156, 78, V)}${bar(50, 46, 96, 10, I)}${bar(50, 62, 66, 10, I)}${bar(50, 82, 50)}${bar(50, 92, 42)}<rect x="136" y="64" width="44" height="34" rx="4" fill="${V}"/></g>
        <g transform="rotate(4 110 150)">${card(36, 112, 156, 74, C)}${bar(50, 126, 82, 10, I)}${bar(50, 146, 60)}${bar(50, 156, 68)}${bar(50, 166, 40)}<rect x="138" y="130" width="42" height="42" rx="4" fill="${C}"/></g>
        ${feed.map((p, i) => `<path d="${p}" fill="none" stroke="${P}" stroke-width="2" stroke-dasharray="4 5"/>${dot(p, { d: 1.6, at: i * 0.7, c: i ? C : V })}`).join("")}
        <rect x="272" y="8" width="120" height="204" rx="18" fill="#050818" stroke="url(#${id}h)" stroke-width="3"/><clipPath id="${id}c"><rect x="278" y="22" width="108" height="180" rx="10"/></clipPath>
        <g clip-path="url(#${id}c)"><g>${post(24, V, "#4a3bd0")}${post(188, C, "#1b93b8")}${post(352, V, "#4a3bd0")}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -164;0 -164;0 -328" keyTimes="0;.38;.5;.88;1" dur="7s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.3 0 .1 1;0 0 1 1;.3 0 .1 1"/></g></g><rect x="316" y="13" width="32" height="5" rx="2.5" fill="${L}"/>
        ${heart(418, 0, P)}${heart(440, 2, V)}${heart(428, 4, C)}`, 68);
    },
  };

  const css = document.createElement("style");
  css.textContent = `.art{display:block;overflow:hidden}.art svg{display:block;width:100%;height:auto}
  .a-turn,.a-beat,.a-type,.a-pop,.a-float,.a-ring,.a-rise{transform-box:fill-box}.a-turn{transform-origin:center;animation:aTurn 14s linear infinite}.a-gear{transform-box:view-box!important;transform-origin:0 0;animation:aTurn 5s linear infinite;animation-direction:var(--dir,normal)}.a-gear[style*="1"]{--dir:reverse}
  .a-beat{transform-origin:center;animation:aBeat 1.8s ease-in-out infinite}.a-blink{animation:aBlink 1.3s infinite;animation-delay:calc(var(--i,0)*.25s)}
  .a-type{transform-origin:0 50%;animation:aType 5s infinite both;animation-delay:calc(var(--i)*.22s)}.a-pop{transform-origin:center;animation:aPop 5s infinite both}
  .a-float{animation:aFloat 3.6s ease-in-out infinite;animation-delay:calc(var(--i)*-.8s)}.a-ring{transform-origin:center;animation:aRing 2.4s ease-out infinite;animation-delay:calc(var(--i)*.4s)}
  .a-rise{animation:aRise 3s ease-out infinite both;animation-delay:calc(var(--i)*.5s)}.a-draw{stroke-dasharray:100;animation:aDraw 5s infinite}
  @keyframes aTurn{to{transform:rotate(360deg)}}@keyframes aBeat{50%{transform:scale(1.1)}}@keyframes aBlink{50%{opacity:.25}}
  @keyframes aType{0%{transform:scaleX(0)}14%,88%{transform:none}96%,100%{transform:scaleX(0)}}@keyframes aPop{0%,58%{transform:scale(0)}66%{transform:scale(1.2)}72%,94%{transform:none}100%{transform:scale(0)}}
  @keyframes aFloat{50%{transform:translateY(-7px)}}@keyframes aRing{from{transform:none;opacity:.9}to{transform:scale(1.7);opacity:0}}
  @keyframes aRise{0%{transform:translateY(20px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translateY(-130px) scale(1.1);opacity:0}}@keyframes aDraw{0%{stroke-dashoffset:100}35%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
  .art.off *{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){.art *{animation:none!important}}`;
  document.head.append(css);

  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* pictures only move while they are on screen */
  const watch = new IntersectionObserver((seen) => seen.forEach((e) => {
    const svg = e.target.firstElementChild, on = e.isIntersecting && !still;
    e.target.classList.toggle("off", !on);
    on ? svg.unpauseAnimations() : svg.pauseAnimations();
  }));
  document.querySelectorAll("[data-art]").forEach((box) => {
    const make = draw[box.dataset.art];
    if (!make) return;
    box.classList.add("art");
    box.innerHTML = make("art-" + box.dataset.art);
    if (still) box.firstElementChild.setCurrentTime(3.6);
    watch.observe(box);
  });
})();
