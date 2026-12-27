(() => {
  const cv = document.getElementById('san-khau');
  if (!cv || !cv.getContext) return;
  const MA = new URL(document.currentScript.src), KHO = (f) => new URL('san-khau/' + f, MA).href + MA.search;
  const itDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DICH = [0, 3, 3.6], R = 31;
  let goc = -0.35, cao = 0.3, gocMuc = goc, caoMuc = cao;
  let W = 1, H = 1, dpr = 1, dprMax = 2, tieuCu = 1;
  let P = [0, 0, 0], phai = [1, 0, 0], len = [0, 0, 1], toi = [0, 1, 0];
  const VP = new Float32Array(16);
  const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const chuan = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const datMay = () => {
    P = [DICH[0] + R * Math.sin(goc) * Math.cos(cao), DICH[1] - R * Math.cos(goc) * Math.cos(cao), DICH[2] + R * Math.sin(cao)];
    toi = chuan(tru(DICH, P)); phai = chuan(cheo(toi, [0, 0, 1])); len = cheo(phai, toi);
    const a = 2 * tieuCu / W, b = 2 * tieuCu / H, gan = 6, xa = 90, A = (xa + gan) / (xa - gan), B = -2 * xa * gan / (xa - gan);
    for (let i = 0; i < 3; i++) { VP[i * 4] = a * phai[i]; VP[i * 4 + 1] = b * len[i]; VP[i * 4 + 2] = A * toi[i]; VP[i * 4 + 3] = toi[i]; }
    VP[12] = -a * cham(phai, P); VP[13] = -b * cham(len, P); VP[14] = -A * cham(toi, P) + B; VP[15] = -cham(toi, P);
  };

  const lop = document.createElement('canvas'), ctx = lop.getContext('2d');
  lop.className = 'so-do'; lop.setAttribute('aria-hidden', 'true'); cv.after(lop);
  const chieu = (X) => { const d = tru(X, P), z = Math.max(0.1, cham(d, toi)); return [W / 2 + cham(d, phai) / z * tieuCu, H / 2 - cham(d, len) / z * tieuCu]; };
  const veSoDo = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.fillStyle = 'rgba(244,241,234,.92)'; ctx.lineWidth = dpr; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(17,20,24,.9)'; ctx.font = `${11 * dpr}px "DM Mono", ui-monospace, monospace`;
    for (const [A, B, chu, lech] of [[[-7, -1.9, 0], [7, -1.9, 0], '14 m', 16], [[-4.5, 6.3, 6.6], [4.5, 6.3, 6.6], 'LED 9 × 5 m', -8]]) {
      const a = chieu(A), b = chieu(B), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 5 * dpr, ny = dx / l * 5 * dpr;
      ctx.shadowBlur = 0; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      for (const p of [a, b]) { ctx.moveTo(p[0] - nx, p[1] - ny); ctx.lineTo(p[0] + nx, p[1] + ny); }
      ctx.stroke(); ctx.shadowBlur = 5 * dpr;
      for (let i = 0; i < 2; i++) ctx.fillText(chu, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lech * dpr);
    }
  };

  const VANG = [1, .62, .16], DO = [1, .09, .11], AM = [1, .78, .52], X6 = [-6, -3.6, -1.2, 1.2, 3.6, 6];
  const den = X6.map((x, i) => ({ p: [x, .3, 7.12], m: i % 2 ? DO : VANG, i, x })).concat(X6.map((x, i) => ({ p: [x, 6.62, 7.12], m: i % 2 ? VANG : DO, i, x, sau: 1 })));
  const tinhDen = (t) => {
    for (const d of den) {
      const f = d.i * 1.7;
      if (d.sau) {
        d.h = chuan([d.x * .11 + .34 * Math.sin(t * .37 + d.i * .9), -.42 - .22 * Math.sin(t * .29 + d.i * .5), 1]); d.l = 11;
      } else {
        const xa = d.i % 3 === 0;
        d.h = chuan(tru([d.x * .45 + 2.6 * Math.sin(t * .45 + f), 2.2 + 2.4 * Math.sin(t * .33 + f * 1.3) - (xa ? 3.5 : 0), xa ? 0 : 1.2], d.p));
        let z = 1.2, l = (z - d.p[2]) / d.h[2]; const y = d.p[1] + d.h[1] * l;
        if (y < 0) l = -d.p[2] / d.h[2];
        d.l = l;
      }
    }
  };

  const CHUNG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 VP; uniform vec3 P; uniform vec2 KHO; uniform float T; uniform sampler2D LED, ANH, MON, GHE;
uniform vec4 DV[17], DH[17]; uniform vec3 DM[17];
const vec3 NEN = vec3(.0667, .0784, .0941);
vec3 sang() { vec3 c = textureLod(LED, vec2(.5), 10.).rgb; return mix(vec3(dot(c, vec3(.33))), c, 1.35) * .85; }
vec3 quet(vec3 p, vec3 n) {
  vec3 s = vec3(0);
  for (int i = 0; i < 6; i++) { vec3 l = DV[i].xyz - p; float d = dot(l, l); l *= inversesqrt(d); s += DM[i] * smoothstep(.9885, .9975, dot(-l, DH[i].xyz)) * max(dot(n, l), 0.) * 105. / d; }
  return s;
}
float hop(vec2 q, vec2 c, vec2 r, float m) { vec2 d = smoothstep(-vec2(m), vec2(m), r - abs(q - c)); return d.x * d.y; }
vec3 canh(vec2 q, float w) { float m = .82 + .22 * cos(q.y * 25.13) * clamp(1. - w * 7., 0., 1.);
  float g = smoothstep(.07, .07 + w, min(.7 - abs(abs(q.x) - 6.1), min(2. - abs(q.y - 3.7), abs(q.y - 3.7)))); return textureLod(LED, vec2((q.x + 4.5) / 9., (q.y - 1.3) / 5.), 5.6).rgb * mix(.8, m, g); }
vec3 guong(vec3 p, vec3 r, float nham) {
  if (r.y < .002) return vec3(0);
  float k = (6.335 - p.y) / r.y, j = (5.485 - p.y) / r.y; vec3 c = vec3(0);
  if (k > 0.) { vec2 q = (p + r * k).xz; float s = max(nham * k, .02); c += textureLod(LED, vec2((q.x + 4.5) / 9., (q.y - 1.3) / 5.), log2(max(s * 60., 1.))).rgb * hop(q, vec2(0, 3.8), vec2(4.5, 2.5), s); }
  if (j > 0.) { vec2 q = (p + r * j).xz; float s = max(nham * j, .02); c += canh(q, s) * hop(vec2(abs(q.x), q.y), vec2(6.1, 3.7), vec2(.7, 2.), s); }
  return c;
}
`, CHUNG_MAU = `
float mep() { vec2 e = min(gl_FragCoord.xy, KHO - gl_FragCoord.xy) / KHO; return smoothstep(0., .10, e.x) * smoothstep(0., .07, e.y); }
vec3 phim(vec3 c) { c *= 2.3; c = c * (1. + c * .12) / (1. + c * .62); c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, 1.12); return pow(clamp(c, 0., 1.), vec3(1. / 2.05)); }
vec4 ra(vec3 c, float a) { c = 1. - (1. - NEN) * (1. - phim(c)); return vec4(mix(NEN, c, a * mep()), 1); }
`, CHUNG_KHOI = `
float bam(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float may(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 o = vec2(0, 1);
  return mix(mix(mix(bam(i), bam(i + o.yxx), f.x), mix(bam(i + o.xyx), bam(i + o.yyx), f.x), f.y), mix(mix(bam(i + o.xxy), bam(i + o.yxy), f.x), mix(bam(i + o.xyy), bam(i + o.yyy), f.x), f.y), f.z); }
float khoi(vec3 p) { p += vec3(T * .16, T * .05, -T * .07); return may(p * .7) * .62 + may(p * 1.9 + 7.) * .38; }
`;
  const VAT_FS = `
in vec3 vP, vN, vS; flat in int vL; out vec4 o;
const vec3 MAU[12] = vec3[12](vec3(.035, .035, .038), vec3(.52, .53, .55), vec3(.03, .03, .034), vec3(.04, .038, .04), vec3(.05, .05, .054), vec3(.025, .025, .027), vec3(.3, .31, .32), vec3(.62, .022, .03), vec3(.05, .047, .045), vec3(.6), vec3(.8, .7, .5), vec3(.8, .1, .1));
const vec2 BONG[12] = vec2[12](vec2(.045, .3), vec2(.42, .26), vec2(0, 1), vec2(0, 1), vec2(.03, .5), vec2(.03, .5), vec2(.3, .3), vec2(.055, .16), vec2(.05, .2), vec2(.3, .3), vec2(0, 1), vec2(0, 1));
void main() {
  vec3 v = normalize(vP - P), n = normalize(vN); if (dot(n, v) > 0.) n = -n;
  vec3 m = MAU[vL], c = m * vS; vec2 b = BONG[vL]; float f = b.x + (1. - b.x) * pow(1. - max(dot(n, -v), 0.), 5.) * (1. - b.y);
  if (b.x > 0.) c += guong(vP, reflect(v, n), b.y) * f * (vL == 1 || vL == 6 ? m * 2.2 : vec3(1.4));
  if (vL == 10) c = vec3(1, .8, .5) * 3.; if (vL == 11) c = vec3(1, .05, .06) * 2.;
  o = ra(c, 1.);
}`;
  const BO = {
    tinh: [`layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec4 s; layout(location=3) in uint l; out vec3 vP, vN, vS; flat out int vL;
void main() { vP = a * 24. - 12.; vN = n; vL = int(l); vec4 c = s * s * 3.; vS = c.rgb + c.a * sang() + quet(vP, n) * .8; gl_Position = VP * vec4(vP, 1); }`, VAT_FS],
    ghe: [`layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 g; layout(location=3) in uint l; out vec3 vP, vN, vS; flat out int vL;
void main() { float w = (g.z - .5) * 6.28318; mat2 q = mat2(cos(w), sin(w), -sin(w), cos(w)); vec3 b = a * 24. - 12.; vP = vec3(q * b.xy + g.xy * 24. - 12., b.z); vN = vec3(q * n.xy, n.z); vL = int(l);
  vec4 c = texelFetch(GHE, ivec2(gl_InstanceID, gl_VertexID), 0); c = c * c * 3.; vS = c.rgb * vec3(1.5, 1.2, .9) + c.a * sang() * 2. + quet(vP, vN) * .7; gl_Position = VP * vec4(vP, 1); }`, VAT_FS],
    phang: [`uniform vec4 O; uniform float Z; out vec3 vP; out vec2 vU; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vU = q; vP = vec3(mix(O.xy, O.zw, q), Z); gl_Position = VP * vec4(vP, 1); }`, `
in vec3 vP; in vec2 vU; out vec4 o; uniform vec4 A, B; uniform float Z;
vec3 lay(vec4 r) { vec2 k = vec2(1408, 868), u = clamp(vec2(vU.x, 1. - vU.y) * r.zw, vec2(.5), r.zw - .5); vec3 c = texture(ANH, (r.xy + u) / k).rgb; return c * c * 3.; }
float ke(vec2 p, vec2 b, float w) { vec2 f = fwidth(p), d = abs(fract(p / b + .5) - .5) * b; vec2 m = 1. - smoothstep(vec2(w), vec2(w) + f, d); m *= min(vec2(1), w * 2. / f + .15); return max(m.x, m.y); }
void main() {
  bool san = Z > 1.; vec3 v = normalize(vP - P), n = vec3(0, 0, 1); float mon = texture(MON, vP.xy / (san ? 3.1 : 5.3)).r, mu = texture(MON, vP.yx / 11.7 + .37).r; mon = mix(mon, mu, .4);
  float he = san ? 1. : .1; vec3 s = lay(A) * he + lay(B).g * he * sang() + quet(vP, n);
  vec3 m = san ? vec3(.025, .0245, .025) : vec3(.070, .070, .072); m *= .35 + mon * 1.3;
  float nham = san ? .016 + .075 * mon : .07 + .14 * mon; vec3 r = reflect(v, n), g = vec3(0); float tg = 0.;
  for (int i = -2; i <= 2; i++) { float w = exp(-float(i * i) * .4); vec3 e = r; e.z += float(i) * nham * .8; g += guong(vP, normalize(e), nham) * w; tg += w; }
  g /= tg; if (!san && vP.y < 0.) { float z = vP.z + r.z * (-vP.y) / r.y; g *= smoothstep(1.05, 1.35, z); } else if (!san) g = vec3(0);
  float f = .05 + .95 * pow(1. - max(-v.z, 0.), 4.); f *= san ? 1.55 : 1.1;
  vec3 c = m * s + g * f * (.4 + mon * 1.2);
  if (san) c *= 1. - .75 * ke(vP.xy + vec2(1, 0), vec2(2, 1), .006); else c *= 1. - .3 * ke(vP.xy, vec2(4), .008);
  float a = 1.; if (!san) { vec2 q = (vP.xy - vec2(0, -3.5)) / vec2(15.5, 15.); a = 1. - smoothstep(.35, 1., length(q)); }
  o = ra(c, a);
}`],
    man: [`uniform vec4 O; uniform float Z; out vec2 vQ; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vQ = mix(O.xy, O.zw, q); gl_Position = VP * vec4(vQ.x, Z, vQ.y, 1); }`, `
in vec2 vQ; out vec4 o;
void main() {
  vec3 c = abs(vQ.x) > 5. ? canh(vQ, .02) : texture(LED, vec2((vQ.x + 4.5) / 9., (vQ.y - 1.3) / 5.), -.5).rgb; vec2 p = vQ - vec2(0, .3), f = fwidth(p), d = abs(fract(p * 2. + .5) - .5) * .5; vec2 k = 1. - smoothstep(vec2(.004), vec2(.004) + f, d); k *= min(vec2(1), .012 / f + .25);
  c = pow(c * .92, vec3(1. / 2.2)) * (1. - .033 * max(k.x, k.y)); o = vec4(mix(NEN, c, mep()), 1);
}`],
    dau: [`layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in float b; out vec3 vP, vN; flat out int vB; flat out vec3 vM;
void main() { vec3 h = DH[gl_InstanceID].xyz, x = normalize(cross(h, vec3(0, 0, 1)) + vec3(1e-5, 0, 0)); mat3 q = b < .5 ? mat3(1) : b < 1.5 ? mat3(x, cross(vec3(0, 0, 1), x), vec3(0, 0, 1)) : mat3(x, cross(h, x), h);
  vP = DV[gl_InstanceID].xyz + q * a; vN = q * n; vB = int(b + .5); vM = DM[gl_InstanceID]; gl_Position = VP * vec4(vP, 1); }`, `
in vec3 vP, vN; flat in int vB; flat in vec3 vM; out vec4 o;
void main() { vec3 v = normalize(vP - P), n = normalize(vN); if (vB == 3) { o = ra(mix(vM, vec3(1), .35) * 4., 1.); return; }
  vec3 c = vec3(.05) * (.25 + sang() * (.5 + .5 * n.y) + .3 * max(n.z, 0.)) + guong(vP, reflect(v, n), .3) * .09 + .02 * pow(1. - abs(dot(n, v)), 3.); o = ra(c, 1.); }`],
    tia: [`out vec3 vP; out vec3 vE; flat out vec3 vM; flat out float vD; void main() { int i = gl_InstanceID; float s = float(gl_VertexID >> 1), e = float(gl_VertexID & 1) * 2. - 1.; vec3 a = DV[i].xyz, h = DH[i].xyz, b = a + h * DH[i].w; vec3 k = normalize(cross(h, P - (a + b) * .5)); float r = mix(.13, .13 + DV[i].w * DH[i].w, s);
  vP = mix(a, b, s) + k * e * r * 1.5; vE = vec3(e * r * 1.5, r, s * DH[i].w); vM = DM[i]; vD = i > 5 && i < 12 ? DH[i].w : 1e4; gl_Position = VP * vec4(vP, 1); }`, `
in vec3 vP, vE; flat in vec3 vM; flat in float vD; out vec4 o;
void main() { float x = vE.x / vE.y, l = vE.z; float i = exp(-x * x * 3.) * (1. - smoothstep(.9, 1.5, abs(x))); i *= exp(-l * .11) * .24 / (vE.y + .22) * (1. - smoothstep(.15, 1., l / vD)) * (.12 + 1.5 * pow(khoi(vP), 1.6)); o = vec4(vM * i * mep(), 0); }`],
    quang: [`out vec2 vQ; flat out vec3 vM; void main() { int i = gl_InstanceID; vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vQ = q; vec3 a = DV[i].xyz + DH[i].xyz * .26, v = normalize(P - a); float f = max(dot(v, DH[i].xyz), 0.); f = .10 + 1.1 * f * f * f; vec3 x = normalize(cross(vec3(0, 0, 1), v)), y = cross(v, x); vM = DM[i] * f; gl_Position = VP * vec4(a + v * .3 + (x * q.x + y * q.y) * (.5 + 1.1 * f), 1); }`, `
in vec2 vQ; flat in vec3 vM; out vec4 o; void main() { float d = length(vQ); o = vec4((vM * exp(-d * d * 9.) + mix(vM, vec3(length(vM)), .6) * exp(-d * d * 90.)) * (1. - smoothstep(.7, 1., d)) * mep(), 0); }`],
    hoi: [`uniform vec4 O; uniform float Z; out vec3 vP; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); q = mix(O.xy, O.zw, q); vP = vec3(q.x, Z, q.y); gl_Position = VP * vec4(vP, 1); }`, `
in vec3 vP; out vec4 o; void main() { vec2 q = vP.xz, d = max(abs(q - vec2(0, 3.8)) - vec2(5.6, 2.2), 0.); float g = exp(-length(d) * .75), k = khoi(vP * vec3(.6, 1, .8)); vec2 e = 1. - smoothstep(vec2(6, 3), vec2(12, 7.6), abs(q - vec2(0, 4))); float t = vP.y > 3. ? .20 : .016; o = vec4(phim(sang() * g * (.3 + k) * t * .3) * e.x * e.y * mep(), 0); }`],
  };
  const TEN = ['VP', 'P', 'KHO', 'T', 'LED', 'ANH', 'MON', 'GHE', 'DV', 'DH', 'DM', 'O', 'Z', 'A', 'B'];
  let gl = null, D = null, bo = {}, vat = {}, phim = null, khungMoi = false;

  const giaiMa = (buf) => {
    const b = new Uint8Array(buf), n = new DataView(buf).getUint32(0, true), so = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), kq = {};
    let o = 4 + n;
    for (const [k, [d, c, s]] of Object.entries(so)) {
      const m = s === 2 ? new Uint16Array(d * c) : new Uint8Array(d * c);
      for (let i = 0; i < c; i++) { let v = 0; for (let j = 0; j < d; j++) { v = (v + b[o + j] + (s === 2 ? b[o + d + j] << 8 : 0)) & 65535; m[j * c + i] = v; } o += d * s; }
      kq[k] = m;
    }
    return kq;
  };

  const dauDen = () => {
    const v = [], mat = (q, n, b) => { for (const i of [0, 1, 2, 0, 2, 3]) v.push(...q[i], ...n, b); };
    const hopDen = (c, r, b) => { for (let t = 0; t < 3; t++) for (const s of [-1, 1]) { const n = [0, 0, 0], u = (t + 1) % 3, w = (t + 2) % 3; n[t] = s; mat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = [...c]; p[t] += s * r[t]; p[u] += i * r[u]; p[w] += j * r[w]; return p; }), n, b); } };
    hopDen([0, 0, .39], [.19, .15, .08], 0); for (const s of [-1, 1]) { hopDen([s * .2, 0, .1], [.025, .06, .2], 1); }
    hopDen([0, 0, .29], [.22, .07, .025], 1);
    const vanh = [[.09, -.24], [.155, -.16], [.16, .06], [.135, .1], [.15, .24], [.13, .24]], n = 14;
    for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318, p = (r, g, z) => [r * Math.cos(g), r * Math.sin(g), z];
      for (let j = 0; j < 5; j++) mat([p(vanh[j][0], a, vanh[j][1]), p(vanh[j][0], b, vanh[j][1]), p(vanh[j + 1][0], b, vanh[j + 1][1]), p(vanh[j + 1][0], a, vanh[j + 1][1])], p(1, (a + b) / 2, 0), 2);
      mat([[0, 0, .225], p(.13, a, .225), p(.13, b, .225), [0, 0, .225]], [0, 0, 1], 3); mat([[0, 0, -.24], p(.09, b, -.24), p(.09, a, -.24), [0, 0, -.24]], [0, 0, -1], 2); }
    return new Float32Array(v);
  };

  const dungCanh = () => {
    const g = gl; bo = {}; vat = {};
    for (const [k, [vs, fs]] of Object.entries(BO)) {
      const p = g.createProgram();
      for (const [l, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(l); g.shaderSource(h, CHUNG + (l === g.FRAGMENT_SHADER ? CHUNG_MAU + CHUNG_KHOI : '') + s); g.compileShader(h); g.attachShader(p, h); }
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(k + ' ' + g.getAttachedShaders(p).map((h) => g.getShaderInfoLog(h)).join(' ') + g.getProgramInfoLog(p));
      bo[k] = { p }; for (const u of TEN) bo[k][u] = g.getUniformLocation(p, u);
    }
    const vao = (cot, chiSo) => {
      const v = g.createVertexArray(); g.bindVertexArray(v);
      cot.forEach(([d, c, kieu, chuanHoa, chia, buoc = 0, lech = 0], i) => { if (d) { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); } g.enableVertexAttribArray(i); if (chuanHoa === 'nguyen') g.vertexAttribIPointer(i, c, kieu, buoc, lech); else g.vertexAttribPointer(i, c, kieu, chuanHoa, buoc, lech); if (chia) g.vertexAttribDivisor(i, 1); });
      if (chiSo) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, chiSo, g.STATIC_DRAW); }
      return v;
    };
    const k = D.khoi, i8 = (a) => new Int8Array(a.buffer);
    vat.tinh = [vao([[k.vt, 3, g.UNSIGNED_SHORT, true], [i8(k.pt), 3, g.BYTE, true], [k.mau, 4, g.UNSIGNED_BYTE, true], [k.vl, 1, g.UNSIGNED_BYTE, 'nguyen']], k.tg), k.tg.length];
    vat.ghe = [vao([[k.gvt, 3, g.UNSIGNED_SHORT, true], [i8(k.gpt), 3, g.BYTE, true], [k.gcho, 3, g.UNSIGNED_SHORT, true, 1], [k.gvl, 1, g.UNSIGNED_BYTE, 'nguyen']], k.gtg), k.gtg.length, k.gcho.length / 3];
    const dd = dauDen(); vat.dau = [vao([[dd, 3, g.FLOAT, false, 0, 28, 0], [null, 3, g.FLOAT, false, 0, 28, 12], [null, 1, g.FLOAT, false, 0, 28, 24]]), dd.length / 7];
    vat.trong = g.createVertexArray(); g.bindVertexArray(null);
    const anh = (o, dat, loc, quan) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + o); g.bindTexture(g.TEXTURE_2D, t); dat(); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, loc); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, loc === g.NEAREST ? loc : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, quan); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, quan); return t; };
    const cat = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(D.anh, x, y, w, h, 0, 0, w, h); return c; };
    const nho = g.LINEAR_MIPMAP_LINEAR;
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    anh(1, () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, D.anh), g.LINEAR, g.CLAMP_TO_EDGE);
    anh(2, () => { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, cat(896, 0, 512, 512)); g.generateMipmap(g.TEXTURE_2D); }, nho, g.REPEAT);
    anh(3, () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, vat.ghe[2], k.gmau.length / 4 / vat.ghe[2], 0, g.RGBA, g.UNSIGNED_BYTE, k.gmau), g.NEAREST, g.CLAMP_TO_EDGE);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    anh(0, () => { g.texImage2D(g.TEXTURE_2D, 0, g.SRGB8_ALPHA8, g.RGBA, g.UNSIGNED_BYTE, cat(0, 512, 480, 266)); g.generateMipmap(g.TEXTURE_2D); }, nho, g.MIRRORED_REPEAT);
    g.activeTexture(g.TEXTURE0);
    g.enable(g.DEPTH_TEST); g.clearColor(.0667, .0784, .0941, 1);
  };

  const DV = new Float32Array(68), DH = new Float32Array(68), DM = new Float32Array(51);
  const veCanh = (t) => {
    const g = gl; tinhDen(t);
    if (khungMoi && phim.readyState > 1) { khungMoi = false; g.texImage2D(g.TEXTURE_2D, 0, g.SRGB8_ALPHA8, g.RGBA, g.UNSIGNED_BYTE, phim); g.generateMipmap(g.TEXTURE_2D); }
    den.forEach((d, i) => { DV.set([...d.p, d.sau ? .085 : .078], i * 4); DH.set([...d.h, d.l], i * 4); DM.set(d.m, i * 3); });
    [-4.8, -2.4, 0, 2.4, 4.8].forEach((x, j) => { const i = 12 + j, h = chuan([x * -.3, 3.1, -6.2]); DV.set([x, .3, 7.22, .27], i * 4); DH.set([...h, 6.9], i * 4); DM.set(AM.map((c) => c * .5), i * 3); });
    g.viewport(0, 0, W, H); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const dung = (k) => { const b = bo[k]; g.useProgram(b.p); g.uniformMatrix4fv(b.VP, false, VP); g.uniform3fv(b.P, P); g.uniform2f(b.KHO, W, H); g.uniform1f(b.T, t); g.uniform1i(b.LED, 0); g.uniform1i(b.ANH, 1); g.uniform1i(b.MON, 2); g.uniform1i(b.GHE, 3); g.uniform4fv(b.DV, DV); g.uniform4fv(b.DH, DH); g.uniform3fv(b.DM, DM); return b; };
    const tam = (b, o, z) => { g.uniform4fv(b.O, o); g.uniform1f(b.Z, z); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    let b;
    dung('tinh'); g.bindVertexArray(vat.tinh[0]); g.drawElements(g.TRIANGLES, vat.tinh[1], g.UNSIGNED_SHORT, 0);
    dung('ghe'); g.bindVertexArray(vat.ghe[0]); g.drawElementsInstanced(g.TRIANGLES, vat.ghe[1], g.UNSIGNED_SHORT, 0, vat.ghe[2]);
    dung('dau'); g.bindVertexArray(vat.dau[0]); g.drawArraysInstanced(g.TRIANGLES, 0, vat.dau[1], 12);
    g.bindVertexArray(vat.trong);
    b = dung('man'); tam(b, [-4.5, 1.3, 4.5, 6.3], 6.335); tam(b, [-6.8, 1.7, -5.4, 5.7], 5.485); tam(b, [5.4, 1.7, 6.8, 5.7], 5.485);
    b = dung('phang'); g.uniform4f(b.A, 0, 0, 448, 224); g.uniform4f(b.B, 448, 0, 448, 224); tam(b, [-7, 0, 7, 7], 1.2);
    g.uniform4f(b.A, 0, 224, 280, 252); g.uniform4f(b.B, 280, 224, 280, 252); tam(b, [-20, -24, 20, 12], 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.depthMask(false);
    b = dung('hoi'); tam(b, [-12, -3, 12, 11], 6.6); tam(b, [-12, .02, 12, 11], -.4);
    dung('tia'); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, 17);
    dung('quang'); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, 12);
    g.disable(g.BLEND); g.depthMask(true);
  };

  const taiCanh = async () => {
    if (!window.WebGL2RenderingContext || !window.DecompressionStream) return;
    const lay = async (f) => { const r = await fetch(KHO(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
    const [k, a] = await Promise.all([
      lay('khoi.bin.gz').then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(giaiMa),
      new Promise((duoc, hong) => { const i = new Image(); i.onload = () => duoc(i); i.onerror = hong; i.src = KHO('anh.webp'); }),
    ]);
    D = { khoi: k, anh: a };
    const g = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!g) return;
    gl = g; dungCanh(); doKhung(); mocGio = performance.now(); veHet(6); cv.style.backgroundImage = 'none'; cv.dataset.xong = '1'; chay();
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; cv.style.backgroundImage = ''; });
    cv.addEventListener('webglcontextrestored', () => { gl = g; dungCanh(); cv.style.backgroundImage = 'none'; chay(); });
    if (!itDong && !(navigator.connection && navigator.connection.saveData)) taiPhim();
  };
  const taiPhim = () => {
    phim = document.createElement('video');
    Object.assign(phim, { muted: true, loop: true, playsInline: true, preload: 'auto', src: KHO('man-led.mp4') });
    phim.className = 'phim-led'; phim.setAttribute('aria-hidden', 'true'); phim.tabIndex = -1; lop.after(phim);
    if (phim.requestVideoFrameCallback) { const moi = () => { khungMoi = true; phim.requestVideoFrameCallback(moi); }; phim.requestVideoFrameCallback(moi); } else phim.addEventListener('timeupdate', () => { khungMoi = true; });
    chieuPhim();
  };
  const chieuPhim = () => { if (!phim) return; if (dangThay && !document.hidden) phim.play().catch(() => {}); else phim.pause(); };

  const doKhung = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(dprMax, window.devicePixelRatio || 1);
    W = lop.width = Math.max(1, Math.round(r.width * dpr)); H = lop.height = Math.max(1, Math.round(r.height * dpr));
    if (gl) { cv.width = W; cv.height = H; }
    tieuCu = Math.min(W - 52 * dpr, H * 1.1) * 1.62;
  };
  let keo = null, lanCuoiCham = -1e9;
  cv.addEventListener('pointerdown', (e) => { if (!gl) return; keo = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.classList.add('dang-keo'); });
  cv.addEventListener('pointermove', (e) => {
    if (!keo) return;
    gocMuc = Math.max(-1.25, Math.min(1.25, gocMuc - (e.clientX - keo.x) * 0.006));
    caoMuc = Math.min(0.85, Math.max(0.05, caoMuc + (e.clientY - keo.y) * 0.004));
    keo = { x: e.clientX, y: e.clientY }; lanCuoiCham = performance.now();
  });
  const tha = () => { keo = null; cv.classList.remove('dang-keo'); lanCuoiCham = performance.now(); };
  cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);

  let dangThay = true, raf = 0, mocGio = 0, truoc = 0, cham30 = 0;
  const gio = () => 6 + (performance.now() - mocGio) / 1000;
  const veHet = (t) => { datMay(); if (gl) veCanh(t); veSoDo(); };
  const vong = (ms) => {
    const t = gio();
    if (!itDong && !keo && ms - lanCuoiCham > 2500) { gocMuc += ((-0.35 + 0.5 * Math.sin((t - 6) * 0.12)) - gocMuc) * 0.01; caoMuc += (0.3 - caoMuc) * 0.01; }
    goc += (gocMuc - goc) * 0.18; cao += (caoMuc - cao) * 0.18;

    if (truoc && ms - truoc < 200) { cham30 = Math.max(0, cham30 + (ms - truoc > 34 ? 1 : -1)); if (cham30 > 45 && dprMax > 1) { dprMax = Math.max(1, dprMax - .5); cham30 = 0; doKhung(); } }
    truoc = ms; veHet(itDong ? 6 : t);
    raf = gl && dangThay && !document.hidden ? requestAnimationFrame(vong) : 0;
  };
  const chay = () => { chieuPhim(); if (!raf && gl && dangThay && !document.hidden) { truoc = 0; raf = requestAnimationFrame(vong); } };

  new ResizeObserver(() => { doKhung(); if (!raf) veHet(6); }).observe(cv);
  new IntersectionObserver((e) => { dangThay = e[0].isIntersecting; chay(); }).observe(cv);
  document.addEventListener('visibilitychange', chay);
  doKhung(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!raf) veHet(6); });
  const san = () => { const gan = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; gan.disconnect(); taiCanh().catch((l) => console.warn('san-khau:', l.message || l)); }, { rootMargin: '0px' }); gan.observe(cv); };
  if (document.readyState === 'complete') san(); else addEventListener('load', san);
})();
