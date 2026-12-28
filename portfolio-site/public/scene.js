/* The 3D data scene behind the portfolio. Every point has a place in five shapes,
   and the graphics chip moves it from one to the next as the page scrolls. */
window.dataScene = (canvas) => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const VERTEX = `
  precision highp float;
  attribute vec4 aR; attribute vec3 aS, aT, aB, aN, aM, aO; attribute vec2 aI;
  uniform float uT, uScene, uIntro, uBurst, uPx, uAsp, uScale, uRot, uTilt, uWaveT, uWide;
  uniform vec2 uMouse, uWave, uOff;
  varying vec3 vC; varying float vA;
  const vec3 CYAN = vec3(.2,.88,1.), VIOLET = vec3(.46,.36,1.), PINK = vec3(1.,.22,.62), ICE = vec3(.82,.9,1.);
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c,-s,s,c); }

  vec3 core(out vec3 c, out float s, out float a){
    if (aR.w > .7) {
      float k = floor(aR.y * 3.), g = aR.x * 6.2832 + uT * (.5 - k * .13), r = 1.32 + k * .2 + (aR.z - .5) * .04;
      vec3 p = vec3(cos(g) * r, 0., sin(g) * r);
      p.yz *= rot(.35 + k * 1.05); p.xy *= rot(k * .8 - .5);
      float head = pow(fract(aR.x + k * .33 - uT * .05), 5.);
      c = mix(VIOLET, CYAN, head); s = 2. + head * 3.5; a = .35 + head * .65;
      return p;
    }
    if (aR.w < .1) { c = mix(PINK, ICE, aR.x); s = 3.2; a = .8; return aS * (.24 + .07 * sin(uT * 2.2) + aR.y * .1); }
    float n = sin(aS.x * 5. + uT * 1.1) * sin(aS.y * 6. - uT * .9) * sin(aS.z * 5. + uT * .7);
    c = mix(VIOLET, CYAN, smoothstep(-.5, .6, aS.y + n)); c = mix(c, PINK, smoothstep(.35, .8, n));
    s = 2.3 + n * 2.; a = .75;
    return aS * (1. + n * .24);
  }
  vec3 stream(out vec3 c, out float s, out float a){
    float x = fract(aR.x + uT * (.035 + aR.y * .03)) * 4.4 - 2.2, e = smoothstep(-.9, .7, x);
    vec2 wild = vec2(aR.z, aR.w) * 2.6 - 1.3;
    wild += vec2(sin(x * 3. + uT + aR.y * 9.), cos(x * 2.6 - uT + aR.x * 9.)) * .22;
    vec2 lane = vec2(floor(aR.z * 7.) / 6. * 1.7 - .85, floor(aR.w * 4.) / 3. * 1.2 - .6);
    float bad = step(aR.y, .16), fall = bad * smoothstep(-.7, .4, x);
    vec2 q = mix(wild, lane, e * (1. - bad)); q.x -= fall * fall * 1.6;
    c = mix(mix(VIOLET, ICE, aR.x * .6), CYAN, e); c = mix(c, PINK, bad * smoothstep(-1.2, -.5, x));
    s = 2.4 + bad * 1.6; a = (1. - fall) * smoothstep(2.2, 1.7, abs(x));
    return vec3(x, q.x, q.y);
  }
  vec3 tables(out vec3 c, out float s, out float a){
    float scan = exp(-pow((aT.x - (fract(uT * .16) * 3.6 - 1.8)) * 5., 2.)), head = step(.79, aT.y);
    c = mix(mix(VIOLET, ICE, .25 + aT.z * .25), CYAN, max(head, scan)); s = 3. + head * 1.4 + scan * 2.6; a = .62 + head * .3 + scan * .4;
    return aT + (aS * .012);
  }
  vec3 bars(out vec3 c, out float s, out float a){
    float h = aB.y * (.9 + .1 * sin(uT * 1.2 + aB.x * 3. + aB.z * 4.)), k = clamp(aB.y / 1.9, 0., 1.);
    c = mix(VIOLET, CYAN, smoothstep(.05, .6, k)); c = mix(c, PINK, smoothstep(.72, 1., k)); s = 2.5; a = .75;
    return vec3(aB.x, h - .95, aB.z);
  }
  vec3 brain(out vec3 c, out float s, out float a){
    if (aR.w < .34) { float p = .5 + .5 * sin(uT * 2. - aN.x * 3.); c = mix(VIOLET, ICE, p); s = 2.6 + p * 1.2; a = .85; return aN + aO * (.085 + p * .02); }
    float t = fract(aR.x + uT * .13), hot = pow(fract(aR.x * 3. - uT * .38 + aR.y * .15), 9.);
    c = mix(VIOLET * .9, CYAN, .35 + hot * .65); c = mix(c, PINK, step(.93, aR.y) * hot); s = 1.7 + hot * 3.6; a = .3 + hot * .7;
    return mix(aN, aM, t) + aO * .008;
  }
  vec3 pick(float k, out vec3 c, out float s, out float a){
    if (k < .5) return core(c, s, a);
    if (k < 1.5) return stream(c, s, a);
    if (k < 2.5) return tables(c, s, a);
    if (k < 3.5) return bars(c, s, a);
    return brain(c, s, a);
  }
  void main(){
    float n = min(floor(uScene), 3.), f = clamp((uScene - n - .3) / .55, 0., 1.), e = smoothstep(0., 1., (f - aR.z * .35) / .65);
    vec3 c1, c2; float s1, s2, a1, a2;
    vec3 p = pick(n, c1, s1, a1), q = pick(n + 1., c2, s2, a2);
    float mid = sin(e * 3.1416);
    p = mix(p, q, e); p.xz *= rot(mid * (aR.x - .5) * 2.6); p += aS * mid * .55;
    vec3 c = mix(c1, c2, e) + mid * .15; float s = mix(s1, s2, e) + mid * 1.4, a = mix(a1, a2, e);
    p.xz *= rot(uRot); p.yz *= rot(uTilt);
    float go = smoothstep(0., 1., uBurst * 1.35 - aR.z * .35), form = smoothstep(0., 1., (uIntro - .34) * 2.9 - aR.z * .5);
    /* loader: fly through a tunnel of records, then pull them together into the initials */
    float tz = fract(aR.z + uT * (.32 + aR.y * .1)) * 7. - 3.4, ta = aR.x * 6.2832 + tz * .55 + uT * .5, tr = .55 + aR.w * 1.5;
    vec3 start = mix(vec3(cos(ta) * tr, sin(ta) * tr, tz), vec3(aI, 0.), form);
    start.xy *= rot(form * (1. - form) * 5.);
    float sweep = exp(-pow((aI.x + aI.y * .3 - (uIntro - .72) * 9. + 1.2) * 3., 2.)) * form;
    p = mix(start, p, go); p += aS * sin(go * 3.1416) * .8;
    vec3 c0 = mix(mix(VIOLET, CYAN, aR.x), mix(VIOLET, CYAN, aI.x * .5 + .5), form); c0 = mix(c0, PINK, step(.88, aR.y) * (1. - form)) + sweep * .9;
    c = mix(c0, c, go); a = mix(.35 + form * .5 + (1. - form) * smoothstep(-3.4, 1., tz) * .9, a, go); s = mix(mix(4.2, 2.5, form) + sweep * 2.4, s, go);
    float depth = 4.4 / max(.6, 4.4 - p.z), size = mix(mix(1., uAsp < 1. ? uAsp * .58 : .4, form), uScale, go);
    vec2 xy = p.xy * size * depth / vec2(uAsp, 1.) + uOff * go;
    vec2 d = (xy - uMouse) * vec2(uAsp, 1.); float l = length(d) + .0001;
    xy += d / l / vec2(uAsp, 1.) * .17 * exp(-l * l * 16.);
    c += CYAN * .5 * exp(-l * l * 22.);
    d = (xy - uWave) * vec2(uAsp, 1.); l = length(d) + .0001;
    float ring = exp(-pow((l - uWaveT * 2.4) * 6., 2.)) * (1. - uWaveT);
    xy += d / l / vec2(uAsp, 1.) * ring * .16; c += ring * .8;
    float quiet = uWide > .5 ? smoothstep(-.3, .12, xy.x) : smoothstep(-.28, .02, xy.y);
    a *= mix(1., mix(.1, 1., quiet), go) * clamp(.35 + depth * .55, .3, 1.1);
    gl_Position = vec4(xy, 0., 1.);
    gl_PointSize = clamp(s * uPx * depth * 1.9, 1.5, 34. * uPx);
    vC = c; vA = a;
  }`;
  const FRAGMENT = `
  precision mediump float; varying vec3 vC; varying float vA;
  void main(){
    float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
    float glow = pow(1. - d, 2.6) * .42 + smoothstep(.42, .16, d) * .75;
    gl_FragColor = vec4(vC * glow * vA, glow * vA * .25);
  }`;

  const build = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, build(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, build(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  } catch (error) {
    console.warn("3D scene is off:", error.message);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const count = Math.min(innerWidth, innerHeight) < 700 ? 9000 : 18000, R = Math.random;
  const ball = () => { const a = R() * 6.2832, y = R() * 2 - 1, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const layers = [5, 8, 9, 7, 4].map((n, i) => Array.from({ length: n }, (_, j) => {
    const a = (j / n) * 6.2832 + i * 0.6, r = [0.62, 0.95, 1.08, 0.88, 0.5][i];
    return [-1.5 + i * 0.75, Math.sin(a) * r, Math.cos(a) * r];
  }));
  const links = layers.slice(0, -1).flatMap((L, i) => L.flatMap((p) => [...layers[i + 1]].sort((a, b) => Math.hypot(a[1] - p[1], a[2] - p[2]) - Math.hypot(b[1] - p[1], b[2] - p[2])).slice(0, 4).map((q) => [p, q])));
  const nodes = layers.flat(), heights = Array.from({ length: 50 }, (_, i) => 0.25 + ((i % 10) / 9) * 1.15 + R() * 0.5);
  const data = { aR: [4, []], aS: [3, []], aT: [3, []], aB: [3, []], aN: [3, []], aM: [3, []], aO: [3, []], aI: [2, []] };
  for (let i = 0; i < count; i++) {
    const r = [R(), R(), R(), R()], link = links[Math.floor(R() * links.length)], cell = Math.floor(R() * 50);
    data.aR[1].push(...r);
    data.aS[1].push(...ball());
    data.aT[1].push((Math.floor(R() * 15) / 14) * 2.7 - 1.35, (Math.floor(R() * 11) / 10) * 1.6 - 0.8, (Math.floor(R() * 4) / 3) * 1.8 - 0.9);
    data.aB[1].push((cell % 10) * 0.29 - 1.3 + R() * 0.17, R() * heights[cell], Math.floor(cell / 10) * 0.36 - 0.72 + R() * 0.17);
    data.aN[1].push(...(r[3] < 0.34 ? nodes[Math.floor(R() * nodes.length)] : link[0]));
    data.aM[1].push(...link[1]);
    data.aO[1].push(...ball());
    data.aI[1].push(0, 0);
  }
  const load = (name) => {
    const [size, values] = data[name], at = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  };
  Object.keys(data).forEach(load);
  const at = {}, set = (name, ...v) => gl["uniform" + v.length + "f"]((at[name] ??= gl.getUniformLocation(program, name)), ...v);

  let width = 0, height = 0, ratio = 1, lost = false;
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; canvas.hidden = true; });
  return {
    /** Points that spell the initials while the page loads. */
    initials(text, font) {
      const o = document.createElement("canvas"), k = o.getContext("2d"), spots = [];
      o.width = 420; o.height = 240;
      k.font = font; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(text, 210, 128);
      const px = k.getImageData(0, 0, 420, 240).data;
      for (let y = 0; y < 240; y += 2) for (let x = 0; x < 420; x += 2) if (px[(y * 420 + x) * 4 + 3] > 120) spots.push([(x - 210) / 150, (120 - y) / 150]);
      if (!spots.length) return;
      data.aI[1] = Array.from({ length: count }, () => { const s = spots[Math.floor(R() * spots.length)]; return [s[0] + R() * 0.012, s[1] + R() * 0.012]; }).flat();
      load("aI");
    },
    resize(quality = 1) {
      ratio = Math.min(devicePixelRatio || 1, 2) * quality;
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(s) {
      if (lost || !width || !height) return;
      const asp = width / height, wide = width >= 900 && asp > 1.05;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      set("uT", s.time); set("uScene", s.scene); set("uIntro", s.intro); set("uBurst", s.burst);
      set("uPx", ratio); set("uAsp", asp); set("uWide", wide ? 1 : 0);
      set("uScale", wide ? Math.min(0.58, asp * 0.33) : Math.min(asp * 0.52, 0.42));
      set("uOff", wide ? 0.42 : 0, wide ? -0.02 : 0.32);
      set("uRot", s.turn); set("uTilt", s.tilt);
      set("uMouse", s.mouse[0], s.mouse[1]); set("uWave", s.wave[0], s.wave[1]); set("uWaveT", s.wave[2]);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
};
