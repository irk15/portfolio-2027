// Where every pixel goes at each stop. Each shape returns N points (x, y, z) in a space about 3 units
// across, plus a "tone" per point: 0 quiet, 1 bright, 2 accent, 3 accent that travels (the flight path).
import land from './land.js?v=23';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jit = s => (rnd() - .5) * s;
const D = Math.PI / 180;

const dots = Uint8Array.from(atob(land), c => c.charCodeAt(0));
const view = new DataView(dots.buffer);
const LAND = Array.from({length: dots.length / 4}, (_, i) => [view.getInt16(i * 4, true) / 100, view.getInt16(i * 4 + 2, true) / 100]);

const AHMEDABAD = [23.02, 72.57], KINGSTON = [44.23, -76.49];
const onGlobe = (lat, lon, r) => [r * Math.cos(lat * D) * Math.sin(lon * D), r * Math.sin(lat * D), r * Math.cos(lat * D) * Math.cos(lon * D)];
// turn the globe so that (lat, lon) faces the viewer
function face([x, y, z], lat, lon) {
  const a = -lon * D, b = lat * D;
  const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
  return [x1, y * Math.cos(b) - z1 * Math.sin(b), y * Math.sin(b) + z1 * Math.cos(b)];
}
const MID = (() => {
  const a = onGlobe(...AHMEDABAD, 1), b = onGlobe(...KINGSTON, 1), m = a.map((v, i) => v + b[i]), l = Math.hypot(...m);
  return [Math.asin(m[1] / l) / D, Math.atan2(m[0], m[2]) / D];
})();
const far = (lat1, lon1, lat2, lon2) => Math.hypot(lat1 - lat2, (lon1 - lon2) * Math.cos(lat1 * D));

function filler(N) {
  const pos = new Float32Array(N * 3), tone = new Float32Array(N);
  let n = 0;
  return {
    pos, tone,
    add(p, t) { if (n < N) { pos.set(p, n * 3); tone[n] = t; n++; } },
    left: () => N - n,
    // whatever is left becomes loose dust around the scene
    dust(spread = 5) { while (n < N) this.add([jit(spread), jit(spread * .65), jit(spread * .6) - .6], 0); return {pos, tone}; }
  };
}

function globe(N, lat, lon, {arc = false} = {}) {
  const f = filler(N), R = 1.28;
  const pin = (p, spread, count) => {
    for (let i = 0; i < count; i++) {
      const h = rnd();
      f.add(face(onGlobe(p[0] + jit(spread), p[1] + jit(spread), R * (1.004 + (i % 3 ? 0 : h * (arc ? .05 : .22)))), lat, lon), 2);
    }
  };
  pin(AHMEDABAD, 3, N * .02 | 0);
  if (arc) {
    pin(KINGSTON, 3, N * .02 | 0);
    const a = onGlobe(...AHMEDABAD, 1), b = onGlobe(...KINGSTON, 1);
    const w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), M = N * .09 | 0;
    for (let i = 0; i < M; i++) {
      const t = i / M, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w);
      const lift = R * (1.01 + Math.sin(t * Math.PI) * .3);
      const p = [0, 1, 2].map(k => (a[k] * s1 + b[k] * s2) * lift + jit(.018));
      f.add(face(p, lat, lon), 3 + t * .999);
    }
  }
  const share = Math.min(1, (f.left() * .82) / LAND.length);
  const copies = Math.max(1, Math.floor((f.left() * .82) / LAND.length));
  for (let c = 0; c < copies; c++) for (const [la, lo] of LAND) {
    if (c === 0 && rnd() > share) continue;
    const home = !arc && far(la, lo, 22, 79) < 11;
    f.add(face(onGlobe(la + jit(c ? 1 : .2), lo + jit(c ? 1 : .2), R), lat, lon), home ? 2 : 1);
  }
  while (f.left() > N * .05) { const y = rnd() * 2 - 1, r = Math.sqrt(1 - y * y), a = rnd() * 6.283; f.add([r * Math.cos(a) * R * .99, y * R * .99, r * Math.sin(a) * R * .99], 0); }
  return f.dust(5.5);
}

// draw with canvas 2D, then turn the inked pixels into points. Red ink means accent.
function ink(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true});
  paint(g);
  const d = g.getImageData(0, 0, w, h).data, out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] > 128) out.push([x, y, d[i] > 200 && d[i + 1] < 120 ? 2 : 1]);
  }
  return out;
}
function scatter(f, pts, count, place) {
  for (let i = 0; i < count && pts.length; i++) { const [x, y, t] = pts[(rnd() * pts.length) | 0]; f.add(place(x + jit(.9), y + jit(.9)), t); }
}

// TCS: three layers of enterprise screens floating in depth
function screens(N) {
  const f = filler(N);
  const frame = (g, W, H) => { g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(3, 3, W - 6, H - 6, 12); g.stroke(); g.beginPath(); g.moveTo(3, 26); g.lineTo(W - 3, 26); g.stroke(); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(16 + i * 12, 15, 3, 0, 7); g.fill(); } };
  const bar = (g, x, y, w, h, red) => { g.fillStyle = red ? '#f40' : '#fff'; g.fillRect(x, y, w, h); };
  const email = ink(150, 200, g => { frame(g, 150, 200); bar(g, 16, 38, 118, 40); g.clearRect(20, 42, 110, 32); bar(g, 40, 54, 70, 8); for (let i = 0; i < 5; i++) bar(g, 16, 90 + i * 13, i % 2 ? 92 : 118, 4); bar(g, 42, 164, 66, 18, true); });
  const dash = ink(260, 180, g => { frame(g, 260, 180); for (let i = 0; i < 6; i++) bar(g, 14, 40 + i * 20, 42, 5); [38, 66, 52, 90, 74, 108].forEach((h, i) => bar(g, 76 + i * 29, 160 - h, 17, h, i === 5)); bar(g, 76, 38, 80, 8); });
  const form = ink(170, 190, g => { frame(g, 170, 190); bar(g, 18, 40, 90, 9); for (let i = 0; i < 3; i++) { g.strokeRect(18, 64 + i * 30, 134, 19); bar(g, 25, 71 + i * 30, 50, 4); } bar(g, 92, 158, 60, 18, true); g.beginPath(); g.lineWidth = 4; g.moveTo(22, 167); g.lineTo(30, 175); g.lineTo(46, 158); g.stroke(); });
  const place = (pts, W, H, s, cx, cy, cz, turn) => (x, y) => { const dx = (x - W / 2) * s; return [cx + dx * Math.cos(turn), cy - (y - H / 2) * s, cz - dx * Math.sin(turn) + jit(.012)]; };
  scatter(f, dash, N * .42 | 0, place(dash, 260, 180, .0088, .05, .12, -.35, 0));
  scatter(f, email, N * .24 | 0, place(email, 150, 200, .0079, -1.02, -.32, .4, .42));
  scatter(f, form, N * .25 | 0, place(form, 170, 190, .0075, 1.05, -.36, .5, -.42));
  return f.dust();
}

// Kingston: the UX double diamond above a digital marketing funnel
function college(N) {
  const f = filler(N);
  const line = (a, b, count, t) => { for (let i = 0; i < count; i++) { const k = rnd(); f.add([a[0] + (b[0] - a[0]) * k + jit(.016), a[1] + (b[1] - a[1]) * k + jit(.016), a[2] + (b[2] - a[2]) * k + jit(.016)], t); } };
  for (const [cx, t] of [[-.74, 1], [.74, 2]]) {
    const L = [cx - .74, .62, 0], R = [cx + .74, .62, 0], ring = [[cx, 1.22, 0], [cx, .62, .6], [cx, .02, 0], [cx, .62, -.6]];
    ring.forEach((p, i) => { line(p, ring[(i + 1) % 4], N * .018 | 0, t); line(L, p, N * .022 | 0, t); line(R, p, N * .022 | 0, t); });
  }
  for (let k = 0; k < 5; k++) {
    const r = 1.05 - k * .2, y = -.28 - k * .25, m = (N * .055 * (r / 1.05) + N * .012) | 0;
    for (let i = 0; i < m; i++) { const a = rnd() * 6.283; f.add([r * Math.cos(a), y + jit(.025), r * Math.sin(a) * .62], k === 4 ? 2 : 1); }
  }
  for (let i = 0; i < N * .05; i++) { const k = rnd(), r = (1 - k) * .9 * rnd(), a = rnd() * 6.283; f.add([r * Math.cos(a), -.2 - k * 1.35, r * Math.sin(a) * .6], 2); }
  return f.dust();
}

// Studio: a skincare line (bottle and jars) beside a storefront
function studio(N) {
  const f = filler(N);
  const lathe = (profile, cx, cy, count, accentBand) => {
    for (let i = 0; i < count; i++) {
      const k = rnd() * (profile.length - 1), j = k | 0, t = k - j, a = rnd() * 6.283;
      const r = profile[j][0] + (profile[j + 1][0] - profile[j][0]) * t, y = profile[j][1] + (profile[j + 1][1] - profile[j][1]) * t;
      f.add([cx + r * Math.cos(a), cy + y, r * Math.sin(a)], accentBand && y > accentBand[0] && y < accentBand[1] ? 2 : 1);
    }
  };
  lathe([[0, 0], [.36, 0], [.38, .08], [.38, 1.12], [.3, 1.3], [.13, 1.4], [.13, 1.6], [.18, 1.6], [.18, 1.84], [0, 1.84]], -.5, -.95, N * .26 | 0, [.35, .8]);
  lathe([[0, 0], [.46, 0], [.48, .06], [.48, .46], [.5, .48], [.5, .68], [0, .68]], .55, -.95, N * .2 | 0, [.12, .34]);
  lathe([[0, 0], [.27, 0], [.28, .34], [.3, .36], [.3, .48], [0, .48]], 1.28, -.95, N * .09 | 0, [.08, .22]);
  const shop = ink(230, 160, g => { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(3, 3, 224, 154, 10); g.stroke(); g.fillRect(3, 24, 224, 2); for (let i = 0; i < 3; i++) { g.strokeRect(18 + i * 68, 70, 58, 54); g.fillRect(18 + i * 68, 132, 40, 5); } g.fillRect(18, 38, 100, 9); g.fillStyle = '#f40'; g.fillRect(160, 36, 48, 16); });
  scatter(f, shop, N * .26 | 0, (x, y) => [.78 + (x - 115) * .0078, .62 - (y - 80) * .0078, -.5]);
  for (let i = 0; i < N * .06; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.75; f.add([.2 + r * Math.cos(a), -.98, r * Math.sin(a) * .5], 0); }
  return f.dust();
}

// Toronto: the skyline with the CN Tower, and a sofa up front
function toronto(N) {
  const f = filler(N), base = -1.05;
  const box = (cx, cy, cz, w, h, d, count, t, edge = .55) => {
    for (let i = 0; i < count; i++) {
      const p = [jit(1), jit(1), jit(1)], axis = (rnd() * 3) | 0;
      p[axis] = rnd() < .5 ? -.5 : .5;
      if (rnd() < edge) p[(axis + 1) % 3] = rnd() < .5 ? -.5 : .5;
      f.add([cx + p[0] * w, cy + p[1] * h, cz + p[2] * d], t);
    }
  };
  const tube = (r0, r1, y0, y1, cx, cz, count, t) => { for (let i = 0; i < count; i++) { const k = rnd(), r = r0 + (r1 - r0) * k, a = rnd() * 6.283; f.add([cx + r * Math.cos(a), y0 + (y1 - y0) * k, cz + r * Math.sin(a)], t); } };
  const tx = .55, tz = -.75;
  tube(.17, .06, base, .55, tx, tz, N * .09 | 0, 1);
  tube(.07, .27, .55, .66, tx, tz, N * .025 | 0, 2);
  tube(.27, .2, .66, .8, tx, tz, N * .035 | 0, 2);
  tube(.055, .045, .8, 1.15, tx, tz, N * .015 | 0, 1);
  tube(.09, .07, 1.15, 1.22, tx, tz, N * .008 | 0, 1);
  tube(.02, .004, 1.22, 1.78, tx, tz, N * .015 | 0, 1);
  [[-1.75, .8, .3], [-1.38, 1.25, .28], [-1.03, .95, .32], [-.62, 1.55, .3], [-.22, 1.1, .34], [.12, .7, .24], [1.02, 1.2, .3], [1.38, .85, .3], [1.74, 1.05, .28]]
    .forEach(([x, h, w], i) => box(x, base + h / 2, -1.05 - (i % 3) * .14, w, h, .28, N * .032 * h | 0, 1, .8));
  // sofa
  const sx = -.6, sz = .8, k = .7, S = (x, y, z, w, h, d, c, t = 2) => box(sx + x * k, base - .12 + y * k, sz + z * k, w * k, h * k, d * k, N * c * .85 | 0, t, .6);
  S(0, .18, 0, 1.5, .2, .6, .07); S(0, .48, -.27, 1.5, .44, .16, .06);
  S(-.84, .3, 0, .18, .44, .64, .035); S(.84, .3, 0, .18, .44, .64, .035);
  S(-.37, .34, .04, .7, .12, .5, .025); S(.37, .34, .04, .7, .12, .5, .025);
  for (const x of [-.78, .78]) for (const z of [-.2, .22]) S(x, .035, z, .07, .08, .07, .004, 1);
  for (let i = 0; i < N * .06; i++) f.add([jit(4.2), base - .03, jit(1.9)], 0);
  return f.dust();
}

// Next: his own mark, with depth
function mark(N, logo) {
  const f = filler(N);
  const pts = ink(180, 174, g => g.drawImage(logo, 0, 0, 180, 174));
  for (let i = 0; i < N * .86 && pts.length; i++) {
    const [x, y] = pts[(rnd() * pts.length) | 0], back = rnd() < .22;
    f.add([(x + jit(1) - 90) * .0132 + (back ? .07 : 0), -(y + jit(1) - 87) * .0132 - (back ? .07 : 0), back ? -.2 : .1 + jit(.04)], back ? 2 : 1);
  }
  return f.dust(6);
}

export function build(N, logo) {
  seed = 7;
  return [
    Object.assign(globe(N, 20, 76), {labels: [['Ahmedabad', face(onGlobe(...AHMEDABAD, 1.66), 20, 76)]]}),
    screens(N),
    (() => {
      const s = globe(N, MID[0] - 24, MID[1], {arc: true});
      s.labels = [['Ahmedabad', face(onGlobe(...AHMEDABAD, 1.55), MID[0] - 24, MID[1])], ['Kingston', face(onGlobe(...KINGSTON, 1.55), MID[0] - 24, MID[1])]];
      return s;
    })(),
    Object.assign(college(N), {labels: [['UX double diamond', [0, 1.5, 0]], ['Marketing funnel', [.98, -.9, 0]]]}),
    studio(N),
    toronto(N),
    mark(N, logo)
  ];
}
