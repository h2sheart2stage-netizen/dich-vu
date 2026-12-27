(() => {
  const cv = document.getElementById('san-khau');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MAU = { ink: [17, 20, 24], paper: [244, 241, 234], do: [226, 43, 50], vang: [248, 178, 20] };
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tron = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  const khoi = [];

  const hop = (x0, y0, z0, x1, y1, z1, mau, vien = 0.12, chia = null) => khoi.push({ a: [x0, y0, z0], b: [x1, y1, z1], mau, vien, chia });

  const SAN = [47, 47, 46], GIAN = [120, 119, 114], TOI = [30, 30, 30];
  hop(-7, 0, 0, 7, 7, 1.2, SAN, 0.12, [2, 1, 1.2]);
  for (let k = 0; k < 3; k++) hop(-1.5, -(k + 1) * 0.5, 0, 1.5, -k * 0.5, 0.3 * (3 - k), SAN);

  const O_LED = [0.5, 0.2, 0.5];
  hop(-4.6, 6.35, 1.2, 4.6, 6.55, 6.3, TOI, 0.05, O_LED);
  hop(-6.9, 5.5, 1.6, -5.3, 5.7, 5.8, TOI, 0.05, O_LED);
  hop(5.3, 5.5, 1.6, 6.9, 5.7, 5.8, TOI, 0.05, O_LED);

  for (const x of [-7.6, 7.6]) for (const y of [0.3, 6.7]) hop(x - 0.2, y - 0.2, 0, x + 0.2, y + 0.2, 8, GIAN, 0.2);
  hop(-7.8, 0.1, 7.6, 7.8, 0.5, 8, GIAN, 0.2);
  hop(-7.8, 6.5, 7.6, 7.8, 6.9, 8, GIAN, 0.2);
  for (const x of [-7.6, 7.6]) hop(x - 0.2, 0.5, 7.6, x + 0.2, 6.5, 8, GIAN, 0.2);

  hop(-9.2, -0.3, 3.8, -8.4, 0.5, 7.4, TOI);
  hop(8.4, -0.3, 3.8, 9.2, 0.5, 7.4, TOI);

  const DEN = [-6, -3.6, -1.2, 1.2, 3.6, 6];
  for (const x of DEN) hop(x - 0.22, 0.08, 7.1, x + 0.22, 0.52, 7.6, TOI, 0.25);

  hop(-2.2, -17, 0, 2.2, -14, 1.0, SAN);
  hop(-1.6, -16.4, 1.0, 1.6, -15.6, 1.25, TOI);

  const duong = [];
  for (let i = 0; i < 16; i++) {
    const x0 = -7.4 + i * 0.925, x1 = x0 + 0.925;
    duong.push([[x0, 0.1, i % 2 ? 7.6 : 8], [x1, 0.1, i % 2 ? 8 : 7.6]]);
  }
  for (const x of [-7.6, 7.6]) for (let i = 0; i < 9; i++) {
    const z0 = i * 0.85, z1 = z0 + 0.85;
    duong.push([[x - 0.2, 0.1, z0], [x + 0.2, 0.1, z1]]);
  }

  const oLed = [];
  const mangLed = (x0, x1, z0, z1, y, cot, hang, loai) => {
    const dx = (x1 - x0) / cot, dz = (z1 - z0) / hang, co = 0.06;
    for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) {
      const a = x0 + i * dx + dx * co, b = x0 + (i + 1) * dx - dx * co;
      const c = z0 + j * dz + dz * co, d = z0 + (j + 1) * dz - dz * co;
      oLed.push({ p: [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], i, j, cot, hang, loai });
    }
  };
  mangLed(-4.5, 4.5, 1.3, 6.2, 6.34, 36, 20, 'chinh');
  mangLed(-6.8, -5.4, 1.7, 5.7, 5.49, 3, 8, 'canh');
  mangLed(5.4, 6.8, 1.7, 5.7, 5.49, 3, 8, 'canh');

  const GHE = [
    '....................................',
    '...............######...............',
    '............###############.........',
    '..........#################.........',
    '.........##################.........',
    '.........##################.........',
    '.........###############............',
    '............##########..............',
    '..........................#.........',
    '........................###.........',
    '.........######......######.........',
    '........####################........',
    '........###############.####........',
    '........####..########..####........',
    '........####......####...###........',
    '........####.......###...###........',
    '........####.......###...##.........',
    '...................###..............',
    '...................###..............',
    '....................................',
  ];
  const trongGhe = (i, j) => GHE[19 - j][i] === '#';

  const mauLed = (o, t) => {
    const u = (o.i + 0.5) / o.cot, v = (o.j + 0.5) / o.hang;
    const song = 0.5 + 0.5 * Math.sin(u * 7 - t * 1.4 + v * 2.2);
    const quet = Math.max(0, 1 - Math.abs(((t * 0.22) % 1.6) - 0.3 - u) * 7);
    if (o.loai === 'chinh' && trongGhe(o.i, o.j)) {
      const nhip = 0.82 + 0.18 * Math.sin(t * 2.1);
      return tron(MAU.do, MAU.paper, quet * 0.35).map((c) => c * nhip);
    }
    if (o.loai === 'canh') {
      const len = 0.5 + 0.5 * Math.sin(v * 9 - t * 2.4);
      return tron([84, 12, 18], MAU.do, len * 0.9);
    }
    const nen = tron([196, 128, 12], MAU.vang, song);
    return tron(nen, MAU.paper, quet * 0.4);
  };

  const khanGia = [];
  for (let y = -2.6; y > -12.6; y -= 1.15) for (let x = -9; x <= 9.01; x += 1.1) {
    const lech = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    khanGia.push([x + ((lech % 1) * 0.3), y, 0]);
  }

  const DICH = [0, 3, 3.6];
  let goc = -0.35, cao = 0.3, R = 31;
  let gocMuc = goc, caoMuc = cao;
  let W = 0, H = 0, dpr = 1, tieuCu = 1, cx = 0, cy = 0;
  let P = [0, 0, 0], phai = [1, 0, 0], len = [0, 0, 1], toi = [0, 1, 0];

  const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const chuan = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  const datMay = () => {
    P = [DICH[0] + R * Math.sin(goc) * Math.cos(cao), DICH[1] - R * Math.cos(goc) * Math.cos(cao), DICH[2] + R * Math.sin(cao)];
    toi = chuan(tru(DICH, P));
    phai = chuan(cheo(toi, [0, 0, 1]));
    len = cheo(phai, toi);
  };
  const chieu = (X) => {
    const d = tru(X, P);
    const z = Math.max(0.1, cham(d, toi));
    return [cx + (cham(d, phai) / z) * tieuCu, cy - (cham(d, len) / z) * tieuCu, z];
  };

  const ANH_SANG = chuan([-0.45, -0.7, 0.85]);
  const MAT = [
    { n: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 1, 0], v: [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]] },
    { n: [-1, 0, 0], v: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]] },
    { n: [1, 0, 0], v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], v: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]] },
  ];

  const tachMat = (q, chia) => {
    if (!chia) return [q];
    const [a, b, , d] = q, u = tru(b, a), v = tru(d, a);
    const truc = (w) => (Math.abs(w[0]) > 1e-6 ? 0 : Math.abs(w[1]) > 1e-6 ? 1 : 2);
    const nu = Math.max(1, Math.round(Math.hypot(u[0], u[1], u[2]) / chia[truc(u)]));
    const nv = Math.max(1, Math.round(Math.hypot(v[0], v[1], v[2]) / chia[truc(v)]));
    const p = (s, t) => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t, a[2] + u[2] * s + v[2] * t];
    const ra = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      ra.push([p(i / nu, j / nv), p((i + 1) / nu, j / nv), p((i + 1) / nu, (j + 1) / nv), p(i / nu, (j + 1) / nv)]);
    }
    return ra;
  };

  const veDa = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); ctx.closePath(); };

  const veLuoiNen = () => {
    ctx.lineWidth = 1 * dpr;
    for (let x = -18; x <= 18; x += 2) {
      const a = chieu([x, -22, 0]), b = chieu([x, 14, 0]);
      ctx.strokeStyle = rgb(MAU.paper, x === 0 ? 0.08 : 0.045);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    for (let y = -22; y <= 14; y += 2) {
      const a = chieu([-18, y, 0]), b = chieu([18, y, 0]);
      ctx.strokeStyle = rgb(MAU.paper, 0.045);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
  };

  const veKichThuoc = () => {
    ctx.save();
    ctx.strokeStyle = rgb(MAU.paper, 0.55);
    ctx.fillStyle = rgb(MAU.paper, 0.8);
    ctx.lineWidth = 1 * dpr;
    ctx.font = `${11 * dpr}px "DM Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    const doan = (A, B, nhan, lechChu) => {
      const a = chieu(A), b = chieu(B);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * 5 * dpr, ny = (dx / l) * 5 * dpr;
      for (const p of [a, b]) { ctx.beginPath(); ctx.moveTo(p[0] - nx, p[1] - ny); ctx.lineTo(p[0] + nx, p[1] + ny); ctx.stroke(); }
      ctx.fillText(nhan, (a[0] + b[0]) / 2 + lechChu[0] * dpr, (a[1] + b[1]) / 2 + lechChu[1] * dpr);
    };
    doan([-7, -1.9, 0], [7, -1.9, 0], '14 m', [0, 16]);
    doan([-4.5, 6.3, 6.6], [4.5, 6.3, 6.6], 'LED 9 × 5 m', [0, -8]);
    ctx.restore();
  };

  const ve = (t) => {
    ctx.clearRect(0, 0, W, H);
    datMay();
    veLuoiNen();

    const ds = [];

    for (const k of khoi) {
      for (const m of MAT) {
        const goc3 = m.v.map((s) => [s[0] ? k.b[0] : k.a[0], s[1] ? k.b[1] : k.a[1], s[2] ? k.b[2] : k.a[2]]);
        const tam = [(goc3[0][0] + goc3[2][0]) / 2, (goc3[0][1] + goc3[2][1]) / 2, (goc3[0][2] + goc3[2][2]) / 2];
        if (cham(m.n, tru(P, tam)) <= 0) continue;
        const sang = 0.5 + 0.5 * Math.max(0, cham(m.n, ANH_SANG));
        const mau = rgb(k.mau.map((c) => c * sang));
        for (const tam4 of tachMat(goc3, k.chia)) {
          const pts = tam4.map(chieu);
          const sau = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4;
          ds.push({ sau, ve() { veDa(pts); ctx.fillStyle = mau; ctx.fill(); ctx.strokeStyle = rgb(MAU.paper, k.vien); ctx.lineWidth = 1 * dpr; ctx.stroke(); } });
        }
      }
    }

    for (const o of oLed) {
      const pts = o.p.map(chieu);
      const sau = (pts[0][2] + pts[2][2]) / 2 - (o.loai === 'chinh' ? 0.4 : 0.08);
      const mau = mauLed(o, t);
      ds.push({ sau, ve() { veDa(pts); ctx.fillStyle = rgb(mau); ctx.fill(); } });
    }

    for (const d of duong) {
      const a = chieu(d[0]), b = chieu(d[1]);
      ds.push({ sau: (a[2] + b[2]) / 2 - 0.25, ve() { ctx.strokeStyle = rgb(MAU.paper, 0.32); ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } });
    }

    for (const g of khanGia) {
      const p = chieu(g), r = Math.max(1, (0.2 * tieuCu) / p[2]);
      ds.push({ sau: p[2], ve() { ctx.fillStyle = rgb(MAU.paper, 0.34); ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); } });
    }

    ds.sort((a, b) => b.sau - a.sau);
    for (const v of ds) v.ve();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    DEN.forEach((x, i) => {
      const pha = i * 1.7;
      const mau = i % 2 ? MAU.do : MAU.vang;
      const dich = [x * 0.45 + 2.6 * Math.sin(t * 0.45 + pha), 2.2 + 2.4 * Math.sin(t * 0.33 + pha * 1.3) - (i % 3 === 0 ? 3.5 : 0), i % 3 === 0 ? 0 : 1.2];
      const A = chieu([x, 0.3, 7.1]), B = chieu(dich);
      const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
      const rong = (1.0 * tieuCu) / B[2];
      const nx = (-dy / l) * rong, ny = (dx / l) * rong;
      const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]);
      g.addColorStop(0, rgb(mau, 0.24)); g.addColorStop(1, rgb(mau, 0.04));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] + nx, B[1] + ny); ctx.lineTo(B[0] - nx, B[1] - ny); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgb(mau, 0.16);
      ctx.beginPath(); ctx.ellipse(B[0], B[1], rong, rong * Math.max(0.2, Math.sin(cao) * 1.2), 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    veKichThuoc();
  };

  const doKhung = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = Math.max(1, Math.round(r.width * dpr));
    H = cv.height = Math.max(1, Math.round(r.height * dpr));
    cx = W / 2; cy = H * 0.5;
    tieuCu = Math.min(W, H * 1.1) * 1.62;
  };

  let keo = null, lanCuoiCham = -1e9;
  cv.addEventListener('pointerdown', (e) => { keo = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.classList.add('dang-keo'); });
  cv.addEventListener('pointermove', (e) => {
    if (!keo) return;
    gocMuc -= (e.clientX - keo.x) * 0.006;
    caoMuc = Math.min(0.85, Math.max(0.05, caoMuc + (e.clientY - keo.y) * 0.004));
    gocMuc = Math.max(-1.25, Math.min(1.25, gocMuc));
    keo = { x: e.clientX, y: e.clientY };
    lanCuoiCham = performance.now();
  });
  const tha = () => { keo = null; cv.classList.remove('dang-keo'); lanCuoiCham = performance.now(); };
  cv.addEventListener('pointerup', tha);
  cv.addEventListener('pointercancel', tha);

  let dangThay = true, raf = 0;
  const vong = (ms) => {
    const t = ms / 1000;
    if (!giamChuyenDong && !keo && ms - lanCuoiCham > 2500) {
      gocMuc += ((-0.35 + 0.5 * Math.sin(t * 0.12)) - gocMuc) * 0.01;
      caoMuc += (0.3 - caoMuc) * 0.01;
    }
    goc += (gocMuc - goc) * 0.18;
    cao += (caoMuc - cao) * 0.18;
    ve(giamChuyenDong ? 6 : t);
    raf = dangThay && !document.hidden ? requestAnimationFrame(vong) : 0;
  };
  const chay = () => { if (!raf && dangThay && !document.hidden) raf = requestAnimationFrame(vong); };

  new ResizeObserver(() => { doKhung(); if (!raf) ve(6); }).observe(cv);
  new IntersectionObserver((e) => { dangThay = e[0].isIntersecting; chay(); }).observe(cv);
  document.addEventListener('visibilitychange', chay);
  doKhung();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(chay);
})();
