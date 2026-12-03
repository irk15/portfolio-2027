// The nine places of the journey, built from simple solids. Each builder fills a group (about 10 units across,
// ground at y = 0, camera looks from +z) and returns the points that can be tapped for an explanation.
export function makeKit(T) {
  const cache = new Map(), glows = [], loader = new T.TextureLoader();
  const mat = (color, rough = .7, metal = 0, extra) => {
    const key = color + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
    if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra}));
    return cache.get(key);
  };
  const glow = (color, day = 0, night = 1.5) => {   // windows and lamps: they come on in the dark theme
    const m = new T.MeshStandardMaterial({color: '#3a3b40', emissive: color, emissiveIntensity: night, roughness: .35});
    glows.push({m, day, night}); return m;
  };
  const put = (g, geo, m, x = 0, y = 0, z = 0, shadow = true) => {
    const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; g.add(o); return o;
  };
  // y is always the bottom of the thing, which makes stacking easy
  const box = (g, w, h, d, m, x = 0, y = 0, z = 0, r = .03) =>
    put(g, r ? new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new T.BoxGeometry(w, h, d), m, x, y + h / 2, z);
  const cyl = (g, rt, rb, h, m, x = 0, y = 0, z = 0, seg = 24) => put(g, new T.CylinderGeometry(rt, rb, h, seg), m, x, y + h / 2, z);
  const ball = (g, r, m, x, y, z, seg = 20) => put(g, new T.SphereGeometry(r, seg, Math.max(8, seg * .7 | 0)), m, x, y, z);
  const group = (g, x = 0, y = 0, z = 0, ry = 0) => { const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const rod = (g, a, b, r, m) => {          // a stick from point a to point b
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
    const o = put(g, new T.CylinderGeometry(r, r, d.length(), 8), m);
    o.position.copy(A).addScaledVector(d, .5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return o;
  };
  const canvasTex = (w, h, paint) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    paint(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const face = (g, w, h, tex, x, y, z, {lit = false} = {}) => {   // a flat picture: print, sign or screen
    const m = lit ? new T.MeshBasicMaterial({map: tex, toneMapped: false}) : new T.MeshStandardMaterial({map: tex, roughness: .75});
    return put(g, new T.PlaneGeometry(w, h), m, x, y, z, false);
  };
  const photo = (url, w, h) => {            // a project cover, cropped to fill the surface
    const t = loader.load(url, tx => {
      const have = tx.image.width / tx.image.height, want = w / h;
      if (have > want) { tx.repeat.set(want / have, 1); tx.offset.set((1 - want / have) / 2, 0); }
      else { tx.repeat.set(1, have / want); tx.offset.set(0, 1 - have / want); }
    });
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  return {T, mat, glow, glows, put, box, cyl, ball, group, rod, canvasTex, face, photo};
}

const FONT = '-apple-system, "Segoe UI", Inter, Arial, sans-serif';
const ORANGE = '#ff5b2e';

function text(g, str, x, y, size, color, weight = 700, align = 'left') {
  g.fillStyle = color; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, x, y);
}

/* ---------- shared props ---------- */
function monitor(k, g, x, y, z, w, h, tex, ry = 0) {
  const m = k.group(g, x, y, z, ry), dark = k.mat('#17181b', .35, .6);
  k.box(m, .34, .03, .24, dark, 0, 0, 0);
  k.box(m, .07, .3, .05, dark, 0, .02, -.03);
  k.box(m, w + .08, h + .08, .06, dark, 0, .26, 0);
  k.face(m, w, h, tex, 0, .26 + (h + .08) / 2, .033, {lit: true});
  return m;
}
function laptop(k, g, x, y, z, tex, ry = 0) {
  const m = k.group(g, x, y, z, ry), alu = k.mat('#b9bbc0', .3, .85);
  k.box(m, .8, .035, .52, alu, 0, 0, 0);
  k.box(m, .66, .004, .3, k.mat('#2a2b30', .6), 0, .036, -.04, 0);
  const lid = k.group(m, 0, .03, -.26); lid.rotation.x = -.22;
  k.box(lid, .8, .52, .025, alu, 0, 0, 0);
  k.face(lid, .74, .46, tex, 0, .26, .015, {lit: true});
  return m;
}
function desk(k, g, x, z, w, d, top = '#a97c50', ry = 0, h = .92) {
  const m = k.group(g, x, 0, z, ry), leg = k.mat('#2b2c31', .4, .7);
  k.box(m, w, .09, d, k.mat(top, .55), 0, h - .09, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(m, .08, h - .09, .08, leg, sx * (w / 2 - .12), 0, sz * (d / 2 - .1));
  return m;
}
function chair(k, g, x, z, ry = 0, color = '#26272c') {
  const m = k.group(g, x, 0, z, ry), seat = k.mat(color, .8), metal = k.mat('#8b8d93', .3, .9);
  k.cyl(m, .3, .32, .05, metal, 0, .04, 0, 5);
  k.cyl(m, .04, .04, .45, metal, 0, .08, 0);
  k.box(m, .58, .11, .55, seat, 0, .52, 0, .05);
  k.box(m, .54, .66, .1, seat, 0, .72, .27, .05);
  return m;
}
function plant(k, g, x, y, z, s = 1) {
  const m = k.group(g, x, y, z); m.scale.setScalar(s);
  k.cyl(m, .2, .14, .32, k.mat('#b5654a', .85), 0, 0, 0);
  const leaf = k.mat('#4f7a52', .8);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = .06 + (i % 3) * .07;
    const l = k.ball(m, .13, leaf, Math.cos(a) * r, .4 + (i % 4) * .09, Math.sin(a) * r, 10);
    l.scale.set(.55, 1.25, .35); l.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5);
  }
}
function tree(k, g, x, z, color, s = 1) {
  const m = k.group(g, x, 0, z); m.scale.setScalar(s);
  const bark = k.mat('#6b4f3b', .9), leaf = k.mat(color, .85, 0, {flatShading: true});
  k.cyl(m, .1, .17, 1.2, bark, 0, 0, 0, 8);
  k.rod(m, [0, .8, 0], [.4, 1.35, .1], .05, bark); k.rod(m, [0, .9, 0], [-.35, 1.45, -.1], .05, bark);
  [[0, 1.85, 0, .7], [.45, 1.55, .1, .46], [-.45, 1.65, -.1, .5], [.1, 2.3, -.1, .42], [-.15, 1.55, .35, .4]].forEach(([px, py, pz, r], i) => {
    const o = k.put(m, new k.T.IcosahedronGeometry(r, 1), leaf, px, py, pz); o.rotation.set(i, i * 2, 0);
  });
}
function palm(k, g, x, z, h = 2.6, lean = .35) {
  const m = k.group(g, x, 0, z), bark = k.mat('#8a6d4f', .95), leaf = k.mat('#4d7d4a', .8, 0, {side: k.T.DoubleSide});
  const curve = new k.T.CatmullRomCurve3([new k.T.Vector3(0, 0, 0), new k.T.Vector3(lean * .3, h * .5, 0), new k.T.Vector3(lean, h, 0)]);
  k.put(m, new k.T.TubeGeometry(curve, 16, .09, 8), bark);
  for (let i = 0; i < 7; i++) {
    const frond = k.group(m, lean, h, 0, i / 7 * 6.283);
    for (let j = 0; j < 5; j++) {
      const t = (j + .5) / 5, l = k.ball(frond, .2, leaf, .15 + t * .95, .12 - t * t * .55, 0, 8);
      l.scale.set(1.15, .09, .75 - t * .5); l.rotation.z = -t * .9;
    }
  }
  for (let i = 0; i < 3; i++) k.ball(m, .09, k.mat('#6a7a35', .7), lean + Math.cos(i * 2) * .12, h - .1, Math.sin(i * 2) * .12, 10);
}
function lamp(k, g, x, y, z, h = 1.7) {
  const m = k.group(g, x, y, z), metal = k.mat('#2b2c31', .35, .8);
  k.cyl(m, .2, .22, .05, metal); k.cyl(m, .022, .022, h, metal);
  k.cyl(m, .17, .3, .32, k.glow('#ffcf8f', .15, .9), 0, h - .08, 0);
}
function stickies(k, g, x, y, z, cols, rows, size = .15) {
  const tones = ['#ffd166', '#ff8a65', '#8ecae6', '#b7e4a8'];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const n = k.box(g, size, size, .012, k.mat(tones[(i + j * 3) % 4], .9), x + i * (size + .04), y + j * (size + .04), z, 0);
    n.rotation.z = Math.sin(i * 7 + j * 3) * .09;
  }
}
function carton(k, g, x, y, z, w, h, d, base, label, sub, ry = 0) {
  const m = k.group(g, x, y, z, ry);
  k.box(m, w, h, d, k.mat(base, .6), 0, 0, 0, .02);
  k.face(m, w * .9, h * .9, k.canvasTex(256, Math.round(256 * h / w), (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff6e5'; c.beginPath(); c.ellipse(W / 2, H * .62, W * .34, H * .2, 0, 0, 7); c.fill();
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#d98b2b' : '#b9661f'; c.beginPath(); c.arc(W * .28 + (i % 5) * W * .11, H * (.6 + (i > 4 ? .07 : -.02)), W * .055, 0, 7); c.fill(); }
    text(c, label, W / 2, H * .2, W * .17, '#fff6e5', 800, 'center'); text(c, sub, W / 2, H * .32, W * .075, '#fff6e5', 500, 'center');
  }), 0, h / 2, d / 2 + .004);
}
function poster(k, g, x, y, z, w, h, paint, ry = 0) {
  const m = k.group(g, x, y, z, ry);
  k.box(m, w + .1, h + .1, .05, k.mat('#1d1e22', .5), 0, 0, -.03);
  k.face(m, w, h, k.canvasTex(360, Math.round(360 * h / w), paint), 0, (h + .1) / 2, .001);
}

/* ---------- 0: Ahmedabad, design school ---------- */
function school(k, g) {
  const sand = k.mat('#c9a27a', .95), T = k.T;
  // a carved stone lattice, after the jali screens Ahmedabad is known for
  const wall = k.group(g, -1.2, 0, -2.6);
  k.box(wall, 4.6, .3, .35, sand); k.box(wall, 4.6, .28, .35, sand, 0, 3.0, 0);
  for (const x of [-2.2, -.73, .73, 2.2]) k.box(wall, .22, 2.8, .3, sand, x, .3, 0);
  for (const cx of [-1.46, 0, 1.46]) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) {
      const ring = k.put(wall, new T.TorusGeometry(.19, .032, 6, j % 2 ? 4 : 8), sand, cx - .4 + i * .4, .52 + j * .43, 0);
      ring.rotation.z = j % 2 ? 0 : Math.PI / 8;
    }
    const arch = k.put(wall, new T.TorusGeometry(.62, .07, 8, 24, Math.PI), sand, cx, 2.55, .05);
  }
  // drafting table with a drawing on it
  const table = k.group(g, .1, 0, .2, -.12), wood = k.mat('#a97c50', .6), metal = k.mat('#2b2c31', .4, .7);
  for (const x of [-.85, .85]) { k.rod(table, [x, 0, .45], [x, .95, -.15], .04, metal); k.rod(table, [x, 0, -.45], [x, 1.05, .15], .04, metal); }
  const top = k.group(table, 0, 1.08, 0); top.rotation.x = .42;
  k.box(top, 2.1, .08, 1.3, wood, 0, -.04, 0);
  const sheet = k.face(top, 1.6, 1.05, k.canvasTex(640, 420, (c, W, H) => {
    c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2b2b2b'; c.lineWidth = 2;
    for (const r of [150, 92, 57]) { c.beginPath(); c.arc(190, 215, r, 0, 7); c.stroke(); }
    c.strokeRect(40, 65, 300, 300); c.beginPath(); c.moveTo(40, 65); c.lineTo(340, 365); c.moveTo(340, 65); c.lineTo(40, 365); c.stroke();
    text(c, 'Aa', 190, 220, 150, '#111', 800, 'center');
    for (let i = 0; i < 7; i++) { c.fillStyle = '#9a9488'; c.fillRect(385, 90 + i * 34, i % 3 === 2 ? 130 : 215, 9); }
    c.fillStyle = ORANGE; c.fillRect(385, 340, 90, 30);
  }), 0, .047, 0); sheet.rotation.x = -Math.PI / 2;
  k.box(top, 1.9, .035, .09, k.mat('#d8c29a', .5), 0, .045, .5);
  k.cyl(g, .3, .3, .09, wood, -1.15, .62, 1.0); k.rod(g, [-1.15, 0, 1.0], [-1.15, .62, 1.0], .05, metal);
  // pencils, swatch fan, books
  const side = desk(k, g, 2.35, -.2, 1.5, .8, '#8d6844', -.28);
  k.cyl(side, .13, .12, .28, k.mat('#c4573a', .6), -.45, .92, 0);
  ['#e63946', '#2a9d8f', '#e9c46a', '#264653', ORANGE].forEach((c, i) => k.rod(side, [-.45, 1.05, 0], [-.45 + (i - 2) * .07, 1.55, (i % 2 - .5) * .1], .018, k.mat(c, .5)));
  for (let i = 0; i < 8; i++) { const s = k.group(side, .15, .925 + i * .006, .05); s.rotation.y = -.9 + i * .24; k.box(s, .5, .006, .11, k.mat(`hsl(${i * 42},65%,55%)`, .6), .24, 0, 0, 0); }
  [['#274c5e', .6], ['#b8432f', .55], ['#e5ddc8', .5]].forEach(([c, w], i) => k.box(side, w, .1, .42, k.mat(c, .7), .45, .92 + i * .1, -.18));
  // posters on easels
  poster(k, g, -3.2, .55, -.6, 1.15, 1.55, (c, W, H) => { c.fillStyle = '#efe8da'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(W / 2, H * .36, W * .32, 0, 7); c.fill(); c.fillStyle = ORANGE; c.fillRect(W * .12, H * .36, W * .76, H * .22); text(c, 'FORM', W / 2, H * .74, 78, '#111', 900, 'center'); text(c, 'follows people', W / 2, H * .86, 32, '#333', 500, 'center'); }, .4);
  for (const x of [-3.5, -2.9]) k.rod(g, [x, 0, -.4], [-3.2, 2.1, -.7], .035, metal);
  tree(k, g, 3.5, -2.0, '#5d8250', 1.15); plant(k, g, -2.2, 0, 1.3, 1.1);
  return {stand: [-1.9, .9, .5], spots: {study: [-.1, 1.2, .6], craft: [2.6, 1.85, -.3], city: [-1.2, 3.35, -2.5]}};
}

/* ---------- 1: Pune, Therefore Design ---------- */
function packaging(k, g) {
  const bench = desk(k, g, .2, -.1, 3.4, 1.25, '#9c744c');
  carton(k, bench, -1.15, .92, 0, .62, .88, .3, '#b3261e', 'MITHAI', 'festive assortment', .2);
  carton(k, bench, -.45, .92, .1, .55, .72, .28, '#1f6f4a', 'NAMKEEN', 'crunchy mix', -.05);
  carton(k, bench, .2, .92, -.05, .6, .95, .3, '#d9831f', 'LADOO', 'pure ghee', -.12);
  carton(k, bench, .95, .92, .12, .68, .42, .5, '#5b2a6e', 'SOAN', 'gift box', -.3);
  for (let i = 0; i < 3; i++) { const p = k.cyl(bench, .11, .13, .36, k.mat(['#e6b422', '#c0392b', '#2e86ab'][i], .25, .5), 1.4 + (i % 2) * .08, .92, -.35 + i * .3); p.scale.z = .45; }
  k.box(bench, .7, .01, .5, k.mat('#f3efe6', .9), -.3, .925, .4, 0);
  k.rod(bench, [.15, .95, .45], [.65, .95, .3], .015, k.mat('#c9ccd1', .2, .9));
  // proofs hung to dry
  const line = k.group(g, 0, 0, -2.2), metal = k.mat('#4a4c52', .4, .8);
  for (const x of [-2.9, 2.9]) k.cyl(line, .05, .06, 2.9, metal, x, 0, 0);
  k.rod(line, [-2.9, 2.78, 0], [2.9, 2.78, 0], .012, metal);
  const inks = [['#b3261e', 'FESTIVE', 'OFFER'], ['#14532d', 'NEW', 'PACK'], ['#f2e9d8', 'IN STORE', 'NOW'], ['#d9831f', 'TASTE', 'OF HOME'], ['#1d3557', 'GIFT', 'BOXES']];
  inks.forEach(([bg, a, b], i) => {
    const x = -2.1 + i * 1.05, fg = bg === '#f2e9d8' ? '#111' : '#fff6e5';
    const sheet = k.face(line, .82, 1.12, k.canvasTex(240, 328, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 4; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = fg; c.beginPath(); c.arc(W / 2, 120, 52, 0, 7); c.fill(); text(c, a, W / 2, 224, 36, fg, 900, 'center'); text(c, b, W / 2, 268, 36, fg, 900, 'center'); }), x, 2.18 - (i % 2) * .04, .02);
    sheet.rotation.z = Math.sin(i * 5) * .04;
    k.box(line, .07, .14, .06, k.mat('#c79a5b', .7), x, 2.7, .02);
  });
  // offset press
  const press = k.group(g, -2.9, 0, .3, .55), body = k.mat('#41545e', .45, .6), roll = k.mat('#c9ccd1', .2, .95);
  k.box(press, 1.4, .85, .9, body, 0, 0, 0, .1);
  k.box(press, .3, .5, .9, body, -.5, .85, 0, .08); k.box(press, .3, .5, .9, body, .5, .85, 0, .08);
  const rollers = [[0, 1.0, .15], [0, 1.3, .11]].map(([x, y, r]) => { const o = k.cyl(press, r, r, .75, roll, x, y, 0, 20); o.position.set(x, y, 0); o.rotation.z = Math.PI / 2; return o; });
  const out = k.box(press, .7, .02, .55, k.mat('#f4f0e6', .9), .05, .88, .62, 0); out.rotation.x = .18;
  // in-store display and boxes ready for the printer's van
  const stand = k.group(g, 2.9, 0, .4, -.5), card = k.mat('#b3261e', .7);
  for (let i = 0; i < 3; i++) { k.box(stand, 1.05, .06, .55, card, 0, .25 + i * .55, 0); for (let j = 0; j < 4; j++) k.box(stand, .19, .3, .22, k.mat(['#f6d365', '#2a9d8f', '#e76f51', '#f4f0e6'][(i + j) % 4], .5), -.36 + j * .24, .31 + i * .55, .04); }
  for (const x of [-.55, .55]) k.box(stand, .06, 1.9, .55, card, x, 0, 0);
  k.face(stand, 1.1, .34, k.canvasTex(330, 102, (c, W, H) => { c.fillStyle = '#fff1d6'; c.fillRect(0, 0, W, H); text(c, 'SPECIAL', W / 2, H / 2, 52, '#b3261e', 900, 'center'); }), 0, 2.08, .1);
  [[1.9, 0, 1.5, .55], [2.4, 0, 1.75, .45], [1.95, .55, 1.52, .4]].forEach(([x, y, z, s], i) => { const b = k.box(g, s, s, s, k.mat('#b08a5e', .95), x, y, z); b.rotation.y = i * .4; k.box(g, s * .16, .004, s, k.mat('#8a6a43', .6), x, y + s, z, 0).rotation.y = i * .4; });
  return {stand: [-1.5, 1.2, .35], spots: {packs: [-.4, 1.95, 0], print: [-2.9, 1.55, .3], campaign: [2.9, 2.35, .4]},
    keep: rollers, update: t => rollers.forEach((r, i) => r.rotation.x = t * (i ? -2 : 1.5))};
}

/* ---------- 2: Kerala, Tata Consultancy Services ---------- */
function office(k, g) {
  // glass office block
  const tower = k.group(g, -2.5, 0, -2.5, .25), frame = k.mat('#8f969e', .35, .75);
  k.box(tower, 2.2, 3.9, 1.3, k.mat('#2f4756', .12, .7), 0, 0, 0, .05);
  for (let f = 0; f <= 7; f++) k.box(tower, 2.28, .07, 1.38, frame, 0, f * .55, 0, 0);
  for (let f = 0; f < 7; f++) for (let c = 0; c < 5; c++) {
    if ((f * 5 + c * 3) % 4 === 0) continue;
    k.box(tower, .32, .38, .02, k.glow((f + c) % 5 ? '#ffd9a0' : '#cfe6ff', 0, .55), -.84 + c * .42, .12 + f * .55, .66, 0);
  }
  k.box(tower, .9, .35, .9, frame, .3, 3.97, 0);
  // the desk: email template on one screen, renewal flow on the other
  const d = desk(k, g, .55, .1, 3.2, 1.2, '#d9d2c4');
  const email = k.canvasTex(420, 520, (c, W, H) => {
    c.fillStyle = '#eef1f5'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(30, 20, W - 60, H - 40);
    c.fillStyle = '#123a73'; c.fillRect(30, 20, W - 60, 150); text(c, 'You’re invited', W / 2, 78, 40, '#fff', 800, 'center'); text(c, 'Virtual event · save your seat', W / 2, 122, 20, '#cfe0ff', 500, 'center');
    c.fillStyle = '#d7dbe2'; for (let i = 0; i < 6; i++) c.fillRect(60, 200 + i * 28, i % 3 === 2 ? 190 : 300, 11);
    c.fillStyle = ORANGE; c.beginPath(); c.roundRect(120, 380, 180, 46, 23); c.fill(); text(c, 'Register', W / 2, 404, 22, '#fff', 700, 'center');
    c.fillStyle = '#e7eaef'; c.fillRect(60, 448, 140, 40); c.fillRect(220, 448, 140, 40);
  });
  const renew = k.canvasTex(760, 460, (c, W, H) => {
    c.fillStyle = '#f5f6f8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f2a37'; c.fillRect(0, 0, 150, H);
    for (let i = 0; i < 6; i++) { c.fillStyle = i === 1 ? ORANGE : '#6b7686'; c.fillRect(24, 40 + i * 44, 100, 10); }
    text(c, 'Renewal', 180, 44, 32, '#111', 800);
    ['Review', 'Confirm', 'Done'].forEach((s, i) => { const x = 220 + i * 190; c.fillStyle = i < 2 ? ORANGE : '#c6ccd4'; c.beginPath(); c.arc(x, 105, 15, 0, 7); c.fill(); if (i < 2) c.fillRect(x + 22, 103, 146, 4); text(c, s, x, 138, 18, '#333', 600, 'center'); });
    for (let i = 0; i < 4; i++) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(180, 170 + i * 58, 550, 46, 8); c.fill(); c.fillStyle = '#8b95a3'; c.fillRect(200, 188 + i * 58, 150, 10); c.fillStyle = '#d9dde3'; c.fillRect(420, 188 + i * 58, 210, 10); c.fillStyle = i < 3 ? '#2e9e6b' : '#c6ccd4'; c.beginPath(); c.arc(704, 193 + i * 58, 10, 0, 7); c.fill(); }
    c.fillStyle = '#1f2a37'; c.beginPath(); c.roundRect(580, 408, 150, 38, 8); c.fill(); text(c, 'Renew', 655, 428, 19, '#fff', 700, 'center');
  });
  monitor(k, d, .35, .92, -.22, 1.55, .94, renew, -.06);
  monitor(k, d, -1.0, .92, -.12, .72, .9, email, .3);
  k.box(d, .9, .035, .28, k.mat('#2b2c31', .5), .3, .92, .3);
  k.box(d, .13, .04, .19, k.mat('#2b2c31', .4), 1.0, .92, .3, .02);
  k.cyl(d, .09, .08, .2, k.mat(ORANGE, .4), 1.32, .92, .05);
  k.put(d, new k.T.TorusGeometry(.06, .016, 8, 16), k.mat(ORANGE, .4), 1.43, 1.02, .05);
  plant(k, d, -1.43, .92, -.3, .7);
  chair(k, g, .85, 1.2, -.3);
  // the executive deck on a presentation screen
  const board = k.group(g, 3.2, 0, -.9, -.45), metal = k.mat('#3a3c42', .4, .8);
  for (const x of [-.7, .7]) k.rod(board, [x, 0, 0], [x * .8, 1.2, 0], .035, metal);
  k.box(board, 1.9, 1.2, .08, metal, 0, 1.1, 0);
  k.face(board, 1.8, 1.1, k.canvasTex(540, 330, (c, W, H) => { c.fillStyle = '#0f2444'; c.fillRect(0, 0, W, H); text(c, 'Quarterly update', 34, 52, 32, '#fff', 800); [90, 130, 118, 170, 210].forEach((h, i) => { c.fillStyle = i === 4 ? ORANGE : '#5b7db8'; c.fillRect(46 + i * 62, 300 - h, 40, h); }); c.strokeStyle = '#5b7db8'; c.lineWidth = 26; c.beginPath(); c.arc(445, 195, 60, 0, 7); c.stroke(); c.strokeStyle = ORANGE; c.beginPath(); c.arc(445, 195, 60, -1.6, 2.2); c.stroke(); }), 0, 1.7, .05, {lit: true});
  palm(k, g, 3.7, 1.1, 2.7, -.45); palm(k, g, -4.0, .2, 3.1, .4); palm(k, g, 4.1, -2.2, 3.4, -.3);
  return {stand: [-1.9, 1.25, .5], spots: {email: [-.55, 2.4, -.1], renewal: [1.15, 1.65, 0], bank: [3.2, 2.55, -.9], kerala: [-2.5, 4.2, -2.5]}};
}

/* ---------- 3: the move ---------- */
function airliner(k, g) {
  const T = k.T, m = new T.Group(), body = k.mat('#f2f3f5', .3, .35), accent = k.mat(ORANGE, .4, .2), dark = k.mat('#22262d', .2, .6);
  g.add(m);
  const prof = [[0, -1.75], [.07, -1.68], [.17, -1.35], [.25, -.8], [.26, .9], [.23, 1.25], [.14, 1.55], [.04, 1.68], [0, 1.7]].map(([r, y]) => new T.Vector2(r, y));
  const hull = k.put(m, new T.LatheGeometry(prof, 28), body); hull.rotation.z = -Math.PI / 2;
  const slab = (pts, depth, mat, y) => { const s = new T.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, z) : s.moveTo(x, z)); const o = k.put(m, new T.ExtrudeGeometry(s, {depth, bevelEnabled: false}), mat, 0, y, 0); o.rotation.x = Math.PI / 2; return o; };
  for (const sz of [1, -1]) {
    slab([[.42, .2 * sz], [-.2, 1.95 * sz], [-.55, 1.95 * sz], [-.3, .2 * sz]], .045, body, -.04);
    slab([[-1.2, .1 * sz], [-1.62, .8 * sz], [-1.82, .8 * sz], [-1.65, .1 * sz]], .035, body, .08);
    const engine = k.cyl(m, .13, .11, .5, dark, 0, 0, 0, 18); engine.position.set(.16, -.22, .72 * sz); engine.rotation.z = Math.PI / 2;
    const lip = k.put(m, new T.TorusGeometry(.125, .022, 8, 20), accent, .42, -.22, .72 * sz); lip.rotation.y = Math.PI / 2;
    for (let i = 0; i < 15; i++) k.ball(m, .028, k.glow('#ffe3b0', .1, 1.4), .95 - i * .13, .08, .252 * sz, 8);
  }
  const fin = new T.Shape(); fin.moveTo(-1.15, 0); fin.lineTo(-1.68, .82); fin.lineTo(-1.92, .82); fin.lineTo(-1.7, 0);
  k.put(m, new T.ExtrudeGeometry(fin, {depth: .05, bevelEnabled: false}), accent, 0, .16, -.025);
  k.ball(m, .12, dark, 1.38, .1, 0).scale.set(1.1, .55, 1.15);
  return m;
}
function crossing(k, g) {
  const T = k.T;
  const water = new T.CircleGeometry(4.9, 72, 0, Math.PI * 2);
  const sea = new T.PlaneGeometry(9.4, 7.4, 46, 36); sea.rotateX(-Math.PI / 2);
  const pos = sea.attributes.position, base = Float32Array.from(pos.array);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x / 4.7, z / 3.7); if (r > 1) { pos.setX(i, x / r); pos.setZ(i, z / r); base[i * 3] = x / r; base[i * 3 + 2] = z / r; } }
  const ocean = k.put(g, sea, k.mat('#2c5b73', .18, .35, {flatShading: true}), 0, .14, 0, false);
  const plane = airliner(k, g);
  // two shores
  for (const [x, c] of [[-3.7, '#c9a27a'], [3.7, '#7d8a5a']]) { const isle = k.cyl(g, .95, 1.15, .36, k.mat(c, .95, 0, {flatShading: true}), x, 0, .6, 9); }
  palm(k, g, -3.95, .45, 1.5, .25);
  const pine = (x, z, s) => { for (let i = 0; i < 3; i++) k.put(g, new T.ConeGeometry((.34 - i * .08) * s, .45 * s, 8), k.mat('#31553f', .9, 0, {flatShading: true}), x, .36 + (.32 + i * .24) * s, z); };
  pine(3.9, .2, 1.3); pine(4.3, .8, .9); pine(3.35, .15, .8);
  // luggage on the Indian side
  const bag = k.group(g, -3.35, .36, 1.0, .3);
  k.box(bag, .48, .62, .24, k.mat('#8a3b2a', .55), 0, .06, 0, .08);
  for (const x of [-.13, .13]) { k.box(bag, .04, .64, .26, k.mat('#5b2519', .6), x, .05, 0, 0); k.ball(bag, .04, k.mat('#111', .5), x, .03, 0, 8); }
  k.put(bag, new T.TorusGeometry(.1, .018, 8, 16, Math.PI), k.mat('#c9ccd1', .3, .9), 0, .68, 0);
  k.box(g, .3, .045, .4, k.mat('#1d3461', .6), -2.9, .37, 1.15).rotation.y = -.5;
  // flight path
  const arc = new T.CatmullRomCurve3([[-3.7, .7, .6], [-2, 2.4, -.2], [0, 3.1, -.6], [2, 2.5, -.2], [3.7, .8, .6]].map(p => new T.Vector3(...p)));
  for (let i = 1; i < 46; i++) { const p = arc.getPoint(i / 46); k.ball(g, .028, k.glow(ORANGE, .5, 1.2), p.x, p.y, p.z, 8); }
  const clouds = [[-2.4, 3.3, -1.8, 1], [1.2, 3.9, -2.2, 1.25], [2.9, 2.9, .4, .7]].map(([x, y, z, s]) => {
    const c = k.group(g, x, y, z); c.scale.setScalar(s);
    const m = k.mat('#e8eaee', 1, 0, {transparent: true, opacity: .8});
    [[0, 0, 0, .34], [.36, -.04, .05, .25], [-.36, -.05, 0, .27], [.1, .14, -.05, .24]].forEach(([px, py, pz, r]) => { const o = k.ball(c, r, m, px, py, pz, 14); o.scale.y = .62; o.castShadow = false; });
    return c;
  });
  const ahead = new T.Vector3();
  return {keep: [ocean, plane, ...clouds], stand: null, spots: {from: [-3.5, 1.35, .9], flight: [0, 3.55, -.6], to: [3.75, 1.45, .5]},
    update: (t, calm) => {
      const u = calm ? .5 : (t * .085 + .18) % 1, p = arc.getPoint(u);
      arc.getPoint(Math.min(1, u + .01), ahead);
      plane.position.copy(p).y += .12;
      plane.rotation.set(0, -Math.atan2(ahead.z - p.z, ahead.x - p.x), Math.atan2(ahead.y - p.y, Math.hypot(ahead.x - p.x, ahead.z - p.z)), 'YZX');
      plane.scale.setScalar(.72 * Math.min(1, u * 9, (1 - u) * 9) + .001);
      for (let i = 0; i < pos.count; i++) pos.setY(i, Math.sin(base[i * 3] * 2.1 + t * 1.3) * .045 + Math.cos(base[i * 3 + 2] * 2.7 + t) * .04);
      pos.needsUpdate = true;
      clouds.forEach((c, i) => c.position.x += Math.sin(t * .2 + i * 2) * .0016);
    }};
}

/* ---------- 4: St. Lawrence College ---------- */
function college(k, g) {
  const T = k.T, stone = k.mat('#b9b4a8', .92), trim = k.mat('#e8e3d6', .8), roof = k.mat('#4b4f57', .6, .3);
  const hall = k.group(g, -1.5, 0, -2.4, .18);
  k.box(hall, 4.4, 2.1, 1.35, stone); k.box(hall, 4.6, .16, 1.55, trim, 0, 2.1, 0);
  k.box(hall, 1.35, 2.75, 1.55, stone, 0, 0, .06);
  const gable = new T.Shape(); gable.moveTo(-.82, 0); gable.lineTo(0, .65); gable.lineTo(.82, 0);
  k.put(hall, new T.ExtrudeGeometry(gable, {depth: 1.6, bevelEnabled: false}), roof, 0, 2.75, -.74);
  for (const x of [-1.9, -1.35, -.95, .95, 1.35, 1.9]) for (const y of [.35, 1.3]) { k.box(hall, .3, .58, .04, trim, x, y - .04, .69, 0); k.box(hall, .23, .5, .05, k.glow('#ffd28c', 0, .8), x, y, .7, 0); }
  k.box(hall, .55, .9, .05, k.mat('#5a3a28', .6), 0, 0, .85);
  for (const x of [-.45, .45]) k.cyl(hall, .07, .08, 1.15, trim, x, 0, .98);
  k.box(hall, 1.2, .12, .35, trim, 0, 1.15, .96); k.box(hall, 1.4, .1, .5, stone, 0, 0, 1.05);
  k.face(hall, 1.24, .3, k.canvasTex(496, 120, (c, W, H) => { c.fillStyle = '#23402f'; c.fillRect(0, 0, W, H); text(c, 'ST. LAWRENCE COLLEGE', W / 2, H / 2, 33, '#f4efe2', 800, 'center'); }), 0, 1.65, .86);
  // whiteboard: double diamond and a marketing funnel
  const wb = k.group(g, 1.9, 0, -.35, -.3), metal = k.mat('#9aa0a8', .3, .85);
  for (const x of [-1.15, 1.15]) { k.rod(wb, [x, 0, .2], [x, .8, 0], .035, metal); k.rod(wb, [x, 0, -.2], [x, .8, 0], .035, metal); }
  k.box(wb, 2.5, 1.55, .07, metal, 0, .75, 0);
  k.face(wb, 2.4, 1.45, k.canvasTex(960, 580, (c, W, H) => {
    c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, W, H); c.lineWidth = 7; c.lineJoin = 'round';
    c.strokeStyle = '#1d2a3a'; for (const x of [50, 330]) { c.beginPath(); c.moveTo(x, 250); c.lineTo(x + 140, 130); c.lineTo(x + 280, 250); c.lineTo(x + 140, 370); c.closePath(); c.stroke(); }
    text(c, 'UX: the double diamond', 50, 55, 38, '#111', 800);
    ['Discover', 'Define', 'Develop', 'Deliver'].forEach((s, i) => text(c, s, 120 + i * 140, 420, 27, '#1d2a3a', 600, 'center'));
    text(c, 'Marketing', 810, 55, 36, '#111', 800, 'center');
    ['Reach', 'Engage', 'Convert', 'Retain'].forEach((s, i) => { const w = 250 - i * 45; c.fillStyle = i === 3 ? ORANGE : `rgba(29,42,58,${.25 + i * .2})`; c.fillRect(810 - w / 2, 120 + i * 85, w, 68); text(c, s, 810, 154 + i * 85, 27, '#fff', 700, 'center'); });
    c.strokeStyle = ORANGE; c.beginPath(); c.moveTo(60, 500); c.bezierCurveTo(220, 460, 380, 550, 600, 495); c.stroke();
  }), 0, 1.525, .04);
  stickies(k, wb, -1.0, .86, .06, 6, 1, .13);
  // study table
  const d = desk(k, g, -.95, .55, 1.7, .9, '#a97c50', .15);
  laptop(k, d, -.2, .92, 0, k.canvasTex(380, 240, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); text(c, 'User journey map', 20, 28, 22, '#111', 800); c.strokeStyle = ORANGE; c.lineWidth = 5; c.beginPath(); [150, 105, 165, 90, 60].forEach((y, i) => i ? c.lineTo(35 + i * 78, y) : c.moveTo(35, y)); c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = '#1d2a3a'; c.beginPath(); c.arc(35 + i * 78, [150, 105, 165, 90, 60][i], 8, 0, 7); c.fill(); c.fillStyle = '#d5d9df'; c.fillRect(12 + i * 76, 195, 58, 30); } }));
  [['#8c2f2f', .46], ['#1f4e5f', .5], ['#d9b44a', .42]].forEach(([c, w], i) => k.box(d, w, .09, .34, k.mat(c, .7), .55, .92 + i * .09, 0));
  // autumn maples and a bench
  tree(k, g, 3.5, -2.1, '#d9602b', 1.3); tree(k, g, -4.1, -.4, '#c23b22', .95); tree(k, g, 2.1, -2.7, '#e09a2f', .85);
  const bench = k.group(g, 3.35, 0, 1.15, -.6), wood = k.mat('#8d6844', .7);
  k.box(bench, 1.3, .07, .42, wood, 0, .45, 0); k.box(bench, 1.3, .3, .06, wood, 0, .65, -.22);
  for (const x of [-.55, .55]) k.box(bench, .07, .45, .4, k.mat('#222', .5, .6), x, 0, 0);
  const leafs = ['#d9602b', '#c23b22', '#e09a2f'];
  for (let i = 0; i < 70; i++) { const a = i * 2.39, r = 1.4 + (i % 23) / 23 * 3.1; const l = k.box(g, .09, .008, .07, k.mat(leafs[i % 3], .9), Math.cos(a) * r, .003, Math.sin(a) * r * .72, 0); l.rotation.y = a; l.castShadow = false; }
  return {stand: [.35, 1.45, 0], spots: {program: [-1.5, 3.5, -2.3], ux: [1.3, 2.55, -.25], marketing: [2.8, 1.15, -.5]}};
}

/* ---------- 5: Kingston, first Canadian projects ---------- */
function fieldwork(k, g) {
  const T = k.T;
  // Oat & Mill: dairy-free ice cream on a little counter
  const bar = k.group(g, -2.8, 0, .1, .4), cream = k.mat('#f2e6cf', .6);
  k.box(bar, 1.8, .85, .75, k.mat('#7ba08c', .6), 0, 0, 0, .08); k.box(bar, 1.95, .09, .9, cream, 0, .85, 0);
  const tub = (x, c, name) => {
    k.cyl(bar, .27, .22, .5, k.mat(c, .55), x, .94, 0, 28); k.cyl(bar, .29, .29, .07, cream, x, 1.44, 0, 28);
    k.face(bar, .34, .26, k.canvasTex(204, 156, (cx, W, H) => { cx.fillStyle = '#fff8ea'; cx.fillRect(0, 0, W, H); text(cx, 'Oat & Mill', W / 2, 54, 33, '#3a2a1c', 800, 'center'); text(cx, name, W / 2, 106, 27, c, 700, 'center'); }), x, 1.19, .262);
  };
  tub(-.58, '#a8642f', 'Caramel'); tub(.02, '#8b4a62', 'Berry'); tub(.62, '#4d6b3c', 'Matcha');
  [['#f0c9a0', 0, .13], ['#d98ca6', .1, .12], ['#a9c48a', .04, .1]].forEach(([c, x, r], i) => k.ball(bar, r, k.mat(c, .8), -.55 + x, 1.58 + i * .12, 0, 16));
  const awning = k.group(bar, 0, 2.15, -.25);
  for (let i = 0; i < 8; i++) { const s = k.box(awning, .24, .05, .75, k.mat(i % 2 ? '#f6efe0' : '#7ba08c', .8), -.84 + i * .24, 0, .12, 0); s.rotation.x = .24; }
  for (const x of [-.9, .9]) k.cyl(bar, .025, .025, 1.3, k.mat('#c9ccd1', .3, .9), x, .9, -.38);
  // Teach@SLC: the redesigned student support page, from the project itself
  const d = desk(k, g, -.2, -.9, 2.1, .95, '#d9d2c4');
  monitor(k, d, 0, .92, -.1, 1.62, 1.0, k.photo('img/work/teach-slc-1.webp', 1.62, 1.0)).userData.case = 'teach-slc';
  k.box(d, .8, .03, .24, k.mat('#2b2c31', .5), 0, .92, .27);
  // City of Kingston: rental houses, the questions renters ask, and a workshop table
  const house = (x, z, w, c, roofc, ry) => {
    const h = k.group(g, x, 0, z, ry);
    k.box(h, w, .9, .85, k.mat(c, .85), 0, 0, 0);
    const s = new T.Shape(); s.moveTo(-w / 2 - .08, 0); s.lineTo(0, .55); s.lineTo(w / 2 + .08, 0);
    k.put(h, new T.ExtrudeGeometry(s, {depth: .95, bevelEnabled: false}), k.mat(roofc, .7), 0, .9, -.475);
    k.box(h, .22, .45, .03, k.mat('#4a2f22', .6), -w * .22, 0, .43);
    for (const [px, py] of [[.2, .4], [.2, .0]]) k.box(h, .26, .24, .03, k.glow('#ffd28c', 0, .9), w * px, .12 + py, .43, 0);
  };
  house(1.9, -2.2, 1.1, '#b4563f', '#3e4148', -.2); house(3.2, -1.8, .95, '#5f7f96', '#37393f', -.35); house(.6, -2.7, .9, '#d3b27c', '#6b3a2e', 0);
  const sign = k.group(g, 3.45, 0, -.55, -.45);
  k.cyl(sign, .03, .03, .75, k.mat('#6b4f3b', .9));
  k.face(sign, .72, .46, k.canvasTex(288, 184, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = ORANGE; c.lineWidth = 12; c.strokeRect(0, 0, W, H); text(c, 'FOR RENT', W / 2, 70, 48, '#111', 900, 'center'); text(c, 'is it genuine?', W / 2, 130, 30, '#555', 500, 'center'); }), 0, .95, .01);
  const round = k.group(g, 2.1, 0, .75);
  k.cyl(round, .85, .85, .07, k.mat('#e8e1d2', .7), 0, .72, 0, 40); k.cyl(round, .06, .06, .72, k.mat('#444', .4, .7)); k.cyl(round, .4, .42, .04, k.mat('#444', .4, .7));
  const map = k.face(round, .85, .62, k.canvasTex(340, 248, (c, W, H) => { c.fillStyle = '#eaf0e4'; c.fillRect(0, 0, W, H); c.fillStyle = '#a8cbe0'; c.beginPath(); c.moveTo(0, 190); c.quadraticCurveTo(170, 150, W, 215); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 70, 0); c.lineTo(i * 70 - 60, 200); c.moveTo(0, i * 40); c.lineTo(W, i * 40 - 30); c.stroke(); } c.fillStyle = ORANGE; for (const [x, y] of [[80, 60], [190, 100], [260, 45], [130, 135]]) { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); } }), -.1, .797, 0);
  map.rotation.x = -Math.PI / 2; map.rotation.z = .2;
  ['#ffd166', '#8ecae6', '#ff8a65', '#b7e4a8', '#ffd166'].forEach((c, i) => { const n = k.box(round, .14, .008, .14, k.mat(c, .9), .45 * Math.cos(i * 1.3 - 1), .792, .45 * Math.sin(i * 1.3 - 1), 0); n.rotation.y = i; });
  tree(k, g, -4.0, -2.0, '#e09a2f', 1.05); plant(k, g, .95, 0, -.55, 1);
  return {stand: [-.55, 1.35, .15], spots: {oat: [-2.8, 2.5, .1], teach: [-.2, 2.45, -1.0], city: [2.1, 1.35, .75], housing: [2.2, 1.85, -2.1]}};
}

/* ---------- 6: the studio ---------- */
function studio(k, g) {
  const T = k.T, wall = k.mat('#d8d2c6', .95);
  k.box(g, 5.4, 3.1, .18, wall, -.7, 0, -2.45);
  k.box(g, .18, 3.1, 2.6, wall, -3.35, 0, -1.15);
  // window with evening light
  k.box(g, .04, 1.4, 1.35, k.mat('#f1ede4', .7), -3.24, 1.15, -1.1);
  k.box(g, .045, 1.24, 1.19, k.glow('#ffbe7d', .35, .75), -3.23, 1.23, -1.1, 0);
  k.box(g, .06, 1.24, .05, k.mat('#f1ede4', .7), -3.22, 1.23, -1.1, 0); k.box(g, .06, .05, 1.19, k.mat('#f1ede4', .7), -3.22, 1.83, -1.1, 0);
  // brand wall: the real project covers
  const frame = (slug, img, x, y, w, h) => { const f = k.group(g, x, y, -2.34); k.box(f, w + .1, h + .1, .05, k.mat('#1d1e22', .5), 0, 0, 0); k.face(f, w, h, k.photo(`img/work/${img}-cover.webp`, w, h), 0, (h + .1) / 2, .03, {lit: true}); f.userData.case = slug; };
  frame('butterlicious', 'butterlicious', -2.2, 1.7, 1.35, .92); frame('cambreeze-india', 'cambreeze', .9, 1.8, 1.2, .8);
  // name cards for the local businesses
  ['Klaver Concrete', 'G&J Cleaning', 'Solarez'].forEach((name, i) => k.face(g, .92, .27, k.canvasTex(368, 108, (c, W, H) => { c.fillStyle = '#faf7f0'; c.fillRect(0, 0, W, H); c.fillStyle = ORANGE; c.fillRect(0, 0, 14, H); text(c, name, W / 2 + 6, H / 2, 38, '#17181b', 800, 'center'); }), -.55, 2.7 - i * .34, -2.34));
  const d = desk(k, g, -.75, -1.65, 2.7, 1.05, '#a97c50');
  monitor(k, d, -.25, .92, -.18, 1.35, .84, k.photo('img/work/butterlicious-2.webp', 1.35, .84)).userData.case = 'butterlicious';
  k.box(d, .8, .03, .25, k.mat('#2b2c31', .5), -.25, .92, .25);
  lamp(k, d, -1.18, .92, -.2, .75);
  // Butterlicious packaging: bottle, jars, soap
  const label = (name, bg) => k.canvasTex(220, 160, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); text(c, 'Butterlicious', W / 2, 60, 31, '#5b3a1e', 800, 'center'); text(c, name, W / 2, 108, 24, '#8a6238', 500, 'center'); });
  const p = k.group(d, .78, .92, .12, -.25);
  k.cyl(p, .12, .13, .44, k.mat('#c8873a', .15, .2, {transparent: true, opacity: .92}), 0, 0, 0); k.cyl(p, .05, .05, .09, k.mat('#2b2118', .4), 0, .44, 0); k.cyl(p, .025, .05, .1, k.mat('#2b2118', .4), 0, .53, 0);
  k.face(p, .19, .15, label('Youthful Oil', '#fbf0dc'), 0, .22, .133);
  k.cyl(p, .16, .16, .22, k.mat('#f5e6c8', .35), .34, 0, .05); k.cyl(p, .17, .17, .07, k.mat('#b8864b', .3, .7), .34, .22, .05); k.face(p, .2, .13, label('Cloud Butter', '#fbf0dc'), .34, .11, .214);
  k.box(p, .28, .1, .19, k.mat('#2e2620', .75), -.33, 0, .1, .04); k.face(p, .22, .08, label('Black Soap', '#e9d6b4'), -.33, .05, .198);
  chair(k, g, -.55, -.6, .15, '#3b3d44');
  // a restaurant front for Q-Bite
  const shop = k.group(g, 2.75, 0, -1.1, -.5);
  k.box(shop, 2.1, 2.35, .75, k.mat('#a94a35', .85), 0, 0, 0); k.box(shop, 2.25, .14, .88, k.mat('#2b2c31', .5), 0, 2.35, 0);
  k.face(shop, 1.7, .36, k.canvasTex(510, 108, (c, W, H) => { c.fillStyle = '#17181b'; c.fillRect(0, 0, W, H); text(c, 'Q-BITE', W / 2, H / 2 + 3, 70, '#ffd166', 900, 'center'); }), 0, 2.05, .385, {lit: true});
  const front = k.group(shop, -.28, .32, .38); k.face(front, 1.2, .98, k.photo('img/work/qbite-cover.webp', 1.2, .98), 0, .49, .01, {lit: true}); front.userData.case = 'qbite';
  k.box(shop, .48, 1.35, .05, k.mat('#2b1d16', .5), .7, 0, .38); k.ball(shop, .03, k.mat('#e6c27a', .2, 1), .55, .68, .42, 8);
  for (let i = 0; i < 7; i++) { const s = k.box(shop, .2, .045, .42, k.mat(i % 2 ? '#f6efe0' : '#d1352b', .8), -.88 + i * .2, 1.5, .55, 0); s.rotation.x = .35; }
  // a Cambreeze-style air cooler
  const cool = k.group(g, 1.2, 0, -.25, -.2), shell = k.mat('#eef1f4', .35, .15), slate = k.mat('#3b4a5a', .4, .3);
  k.box(cool, .8, 1.45, .55, shell, 0, .1, 0, .12);
  for (const x of [-.3, .3]) k.ball(cool, .07, slate, x, .08, .18, 10);
  const fanwell = k.cyl(cool, .29, .29, .04, slate, 0, 0, 0, 36); fanwell.position.set(0, 1.12, .27); fanwell.rotation.x = Math.PI / 2;
  const fan = k.group(cool, 0, 1.12, .3);
  for (let i = 0; i < 5; i++) { const b = k.group(fan); b.rotation.z = i * 1.2566; const blade = k.ball(b, .12, k.mat('#8fb8d8', .35, .2), .12, 0, 0, 12); blade.scale.set(1.05, .55, .12); }
  k.put(fan, new T.TorusGeometry(.29, .018, 8, 36), shell); k.ball(fan, .05, shell, 0, 0, .03, 10);
  for (let i = 0; i < 6; i++) k.box(cool, .6, .025, .02, slate, 0, .3 + i * .08, .285, 0);
  k.box(cool, .5, .07, .02, k.mat(ORANGE, .4), 0, 1.47, .285, 0);
  // the studio cat, asleep on a rug
  k.cyl(g, 1.15, 1.15, .02, k.mat('#7a4535', 1), -2.1, .002, .55, 40);
  const cat = k.group(g, -2.15, .02, .55, .5), fur = k.mat('#c9853f', .95), pale = k.mat('#efd9bb', .95);
  const curl = k.ball(cat, .3, fur, 0, .17, 0); curl.scale.set(1.25, .62, 1);
  k.ball(cat, .16, fur, .3, .2, .13); k.ball(cat, .08, pale, .38, .16, .22, 10);
  for (const x of [.22, .38]) k.put(cat, new T.ConeGeometry(.055, .11, 4), fur, x, .36, .1);
  const tail = new T.CatmullRomCurve3([[-.34, .1, -.05], [-.3, .08, .26], [.02, .07, .34], [.24, .07, .3]].map(v => new T.Vector3(...v)));
  k.put(cat, new T.TubeGeometry(tail, 20, .055, 8), fur);
  plant(k, g, -2.85, 0, -1.9, 1.7); plant(k, g, .55, 0, -1.95, 1.2);
  return {stand: [.15, 1.35, 0], spots: {butter: [.1, 1.75, -1.5], qbite: [2.75, 2.7, -1.0], cooler: [1.2, 1.85, -.2], small: [-.55, 3.0, -2.3]},
    keep: [fan, curl], update: (t, calm) => { if (!calm) fan.rotation.z = -t * 5; curl.scale.y = .62 + Math.sin(t * 1.7) * .018; }};
}

/* ---------- 7: Toronto, Leon's ---------- */
function toronto(k, g) {
  const T = k.T, concrete = k.mat('#b8b6b0', .8);
  const tower = k.group(g, 1.9, 0, -2.5);
  k.cyl(tower, .13, .42, 3.6, concrete, 0, 0, 0, 6);
  for (const a of [0, 2.094, 4.188]) k.rod(tower, [Math.sin(a) * .62, 0, Math.cos(a) * .62], [Math.sin(a) * .12, 2.0, Math.cos(a) * .12], .07, concrete);
  const pod = [[.12, 0], [.42, .08], [.5, .2], [.46, .28], [.5, .3], [.48, .42], [.3, .5], [.14, .56]].map(([r, y]) => new T.Vector2(r, y));
  k.put(tower, new T.LatheGeometry(pod, 32), k.mat('#d6d4cf', .5, .3), 0, 3.3, 0);
  k.put(tower, new T.TorusGeometry(.47, .035, 8, 40), k.glow('#ff5b4a', .25, 1.8), 0, 3.52, 0).rotation.x = Math.PI / 2;
  k.cyl(tower, .08, .11, .8, concrete, 0, 3.8, 0, 8); k.cyl(tower, .17, .13, .16, concrete, 0, 4.5, 0, 16); k.cyl(tower, .012, .05, 1.0, k.mat('#d8d8d8', .3, .8), 0, 4.62, 0, 8);
  const block = (x, z, w, h, d, c) => {
    const b = k.group(g, x, 0, z);
    k.box(b, w, h, d, k.mat(c, .25, .6), 0, 0, 0, .02);
    for (let f = 0; f < Math.floor(h / .24) - 1; f++) for (let i = 0; i < Math.floor(w / .18); i++) {
      if ((f * 7 + i * 5 + Math.round(x * 10)) % 3 === 0) continue;
      k.box(b, .09, .12, .012, k.glow((f + i) % 4 ? '#ffd9a0' : '#bfe0ff', 0, .75), -w / 2 + .12 + i * .18, .15 + f * .24, d / 2 + .004, 0).castShadow = false;
    }
  };
  block(-4.0, -1.8, .75, 1.9, .7, '#43566b'); block(-3.1, -2.7, .8, 2.9, .7, '#2f3d4d'); block(-2.15, -3.0, .7, 2.2, .6, '#586a7d');
  block(-1.15, -3.05, .8, 3.4, .65, '#34465c'); block(.05, -3.1, .75, 2.0, .6, '#4c5a68'); block(3.1, -2.5, .8, 2.5, .65, '#394b60'); block(3.95, -1.6, .7, 1.6, .6, '#566577');
  const dome = k.group(g, 3.0, 0, -1.25); k.ball(dome, .72, k.mat('#cfd2d6', .45, .4, {flatShading: true}), 0, 0, 0, 22).scale.y = .6;
  // showroom: a sofa on a rug
  k.box(g, 3.6, .035, 2.2, k.mat('#c9bca4', 1), -1.0, 0, .05);
  const sofa = k.group(g, -1.2, 0, -.35, .12), cloth = k.mat('#c4502e', .95), cush = k.mat('#d8643c', .98), leg = k.mat('#4a3526', .5);
  k.box(sofa, 2.5, .28, 1.0, cloth, 0, .14, 0, .09); k.box(sofa, 2.5, .7, .24, cloth, 0, .35, -.4, .11);
  for (const x of [-1.17, 1.17]) k.box(sofa, .28, .5, 1.02, cloth, x, .22, 0, .13);
  for (const x of [-.52, .52]) { k.box(sofa, 1.0, .2, .76, cush, x, .4, .08, .09); k.box(sofa, .96, .5, .2, cush, x, .58, -.24, .1).rotation.x = -.12; }
  for (const [x, c, r] of [[-.82, '#e9dcc3', .2], [.8, '#2f4a45', -.24]]) k.box(sofa, .42, .4, .14, k.mat(c, .98), x, .62, -.02, .07).rotation.set(-.25, 0, r);
  for (const x of [-1.15, 1.15]) for (const z of [-.38, .38]) k.cyl(sofa, .05, .03, .14, leg, x, 0, z, 10);
  const coffee = k.group(g, -.9, 0, .75);
  k.cyl(coffee, .5, .5, .06, k.mat('#8d6844', .35), 0, .38, 0, 40);
  for (let i = 0; i < 3; i++) k.rod(coffee, [Math.sin(i * 2.09) * .38, 0, Math.cos(i * 2.09) * .38], [Math.sin(i * 2.09) * .2, .38, Math.cos(i * 2.09) * .2], .025, leg);
  k.cyl(coffee, .08, .06, .18, k.mat('#e9e4d8', .3), .14, .44, 0); k.box(coffee, .32, .04, .24, k.mat('#2f4a45', .7), -.15, .44, .05);
  lamp(k, g, -3.0, 0, -.5, 1.85); plant(k, g, .55, 0, -.9, 1.7);
  // the shoot: camera, softbox and the edit on screen
  const metal = k.mat('#222327', .35, .75);
  const cam = k.group(g, .95, 0, .95, .65);
  for (let i = 0; i < 3; i++) k.rod(cam, [Math.sin(i * 2.09) * .35, 0, Math.cos(i * 2.09) * .35], [0, 1.1, 0], .022, metal);
  k.box(cam, .46, .28, .3, metal, 0, 1.1, 0, .05); const lens = k.cyl(cam, .1, .12, .24, metal, 0, 0, 0, 24); lens.position.set(-.32, 1.24, 0); lens.rotation.z = Math.PI / 2;
  const glass = k.put(cam, new T.CircleGeometry(.08, 24), k.mat('#385a8a', .05, .9), -.445, 1.24, 0); glass.rotation.y = -Math.PI / 2;
  k.ball(cam, .025, k.glow('#ff2e2e', 1, 2), .1, 1.4, .15, 8);
  const soft = k.group(g, -3.35, 0, .85, .8);
  k.cyl(soft, .025, .03, 1.7, metal); k.cyl(soft, .25, .27, .04, metal);
  const sb = k.group(soft, 0, 1.75, 0); sb.rotation.x = .2;
  k.box(sb, .85, .62, .18, metal, 0, -.31, 0); k.box(sb, .76, .53, .02, k.glow('#fff4e0', .6, 1.1), 0, -.265, .1, 0);
  const d = desk(k, g, 2.45, .15, 1.75, .8, '#2f3036', -.45);
  monitor(k, d, 0, .92, -.1, 1.35, .86, k.photo('img/work/leons-cover.webp', 1.35, .86)).userData.case = 'leons-comfortable';
  k.face(d, 1.35, .2, k.canvasTex(675, 100, (c, W, H) => { c.fillStyle = '#17181b'; c.fillRect(0, 0, W, H); let x = 8; ['#5b7db8', ORANGE, '#2e9e6b', '#8e6bc9', '#5b7db8', ORANGE].forEach((col, i) => { const w = 70 + (i * 41) % 80; c.fillStyle = col; c.fillRect(x, 14, w, 30); c.fillStyle = '#2e9e6b'; for (let j = 0; j < w; j += 6) c.fillRect(x + j, 72 - Math.abs(Math.sin(j + i)) * 16, 3, Math.abs(Math.sin(j + i)) * 32); x += w + 5; }); c.fillStyle = '#fff'; c.fillRect(240, 4, 3, 94); }), 0, 1.04, .22, {lit: true});
  return {stand: [.15, 1.45, -.15], spots: {sofa: [-1.2, 1.35, -.35], reel: [2.45, 2.35, .1], shoot: [.95, 1.7, .95], city: [1.9, 5.2, -2.5]}};
}

/* ---------- 8: next ---------- */
function next(k, g, logo) {
  const T = k.T;
  k.cyl(g, 1.7, 1.95, .35, k.mat('#2b2c31', .35, .55), 0, 0, -.5, 56);
  k.put(g, new T.TorusGeometry(1.72, .03, 8, 80), k.glow(ORANGE, .7, 1.6), 0, .36, -.5).rotation.x = Math.PI / 2;
  const mark = k.canvasTex(512, 495, (c, W, H) => { c.drawImage(logo, 0, 0, W, H); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); });
  const coin = k.group(g, 0, 2.3, -.5);
  const depth = k.mat(ORANGE, .35, .3, {map: mark, transparent: true, alphaTest: .5});
  for (let i = 0; i < 9; i++) k.put(coin, new T.PlaneGeometry(2.1, 2.03), depth, 0, 0, -.02 - i * .018, false);
  k.front = k.mat('#f4f2ee', .3, .2, {map: mark, transparent: true, alphaTest: .5});
  k.put(coin, new T.PlaneGeometry(2.1, 2.03), k.front, 0, 0, 0, false);
  const easel = k.group(g, 2.8, 0, .1, -.5), wood = k.mat('#a97c50', .6);
  for (const x of [-.5, .5]) k.rod(easel, [x, 0, .2], [x * .25, 2.1, -.1], .035, wood);
  k.rod(easel, [0, 0, -.7], [0, 2.0, -.15], .035, wood);
  k.box(easel, 1.3, 1.0, .06, k.mat('#f6f4ee', .9), 0, .8, .05);
  k.face(easel, 1.2, .9, k.canvasTex(480, 360, (c, W, H) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, W, H); c.setLineDash([18, 14]); c.strokeStyle = ORANGE; c.lineWidth = 6; c.strokeRect(30, 30, W - 60, H - 60); text(c, 'Your project', W / 2, H / 2 - 22, 52, '#111', 800, 'center'); text(c, 'starts here', W / 2, H / 2 + 42, 36, '#666', 500, 'center'); }), 0, 1.3, .085);
  const post = k.group(g, -2.8, 0, .35, .45), red = k.mat('#c8372d', .4, .4);
  k.cyl(post, .06, .07, .95, k.mat('#444', .4, .7)); k.box(post, .75, .36, .45, red, 0, .95, 0, .17);
  k.box(post, .04, .3, .04, k.mat('#ffd166', .4), .4, 1.2, 0); k.box(post, .2, .12, .03, k.mat('#ffd166', .4), .49, 1.4, 0);
  const letter = k.box(post, .3, .2, .012, k.mat('#fff', .8), -.05, 1.37, .05, 0);
  tree(k, g, -3.7, -2.0, '#5d8250', 1); tree(k, g, 3.7, -2.1, '#d9602b', .9);
  return {stand: [-1.2, 1.5, .25], spots: {hello: [-2.8, 1.75, .35], project: [2.8, 2.2, .1]}, keep: [coin, letter],
    update: (t, calm) => { coin.rotation.y = calm ? 0 : Math.sin(t * .6) * .55; coin.position.y = 2.3 + Math.sin(t * 1.2) * .07; letter.position.y = 1.47 + Math.sin(t * 2) * .03; }};
}

export const builders = [school, packaging, office, crossing, college, fieldwork, studio, toronto, next];

/* ---------- a small Rohit who walks the route ---------- */
export function makeWalker(k) {
  const T = k.T, root = new T.Group(), body = new T.Group(); root.add(body);
  const coat = k.mat('#18191d', .85), shirt = k.mat('#0c0c0e', .9), skin = k.mat('#b97f5c', .75), hair = k.mat('#1a1210', .8);
  const legs = [-1, 1].map(s => { const hip = k.group(body, s * .11, .72, 0); k.cyl(hip, .08, .07, .66, shirt, 0, -.66, 0, 12); k.box(hip, .15, .09, .27, k.mat('#0a0a0b', .35, .3), 0, -.72, .05, .04); return hip; });
  const torso = k.cyl(body, .22, .31, .86, coat, 0, .52, 0, 20); torso.scale.z = .68;
  k.box(body, .14, .3, .03, skin, 0, 1.08, .155, 0);
  for (const s of [-1, 1]) { const lapel = k.box(body, .09, .46, .035, k.mat('#24252b', .8), s * .1, .94, .18, .012); lapel.rotation.z = -s * .24; }
  k.ball(body, .035, k.mat('#3a3b40', .3, .6), .06, .82, .21, 8);
  const arms = [-1, 1].map(s => { const sh = k.group(body, s * .27, 1.33, 0); sh.rotation.z = s * .09; k.cyl(sh, .07, .06, .6, coat, 0, -.6, 0, 12); k.ball(sh, .058, skin, 0, -.64, 0, 10); return sh; });
  const head = k.group(body, 0, 1.38, 0);
  k.cyl(head, .07, .075, .1, skin, 0, -.02, 0, 12);
  k.ball(head, .18, skin, 0, .21, 0, 24).scale.set(.94, 1.1, .96);
  k.ball(head, .165, hair, 0, .12, .035, 20).scale.set(.98, .68, .98);
  k.ball(head, .19, hair, 0, .33, -.025, 24).scale.set(1.02, .74, 1.02);
  k.ball(head, .12, hair, .03, .42, .07, 16).scale.set(1.2, .7, 1);
  for (const s of [-1, 1]) { k.box(head, .13, .07, .03, k.mat('#050506', .08, .7), s * .078, .205, .172, .02); k.box(head, .012, .02, .17, shirt, s * .162, .24, .09, 0); k.ball(head, .035, skin, s * .17, .19, 0, 8); }
  k.box(head, .04, .014, .02, shirt, 0, .25, .18, 0);
  k.ball(head, .025, skin, 0, .16, .185, 8);
  k.box(head, .07, .014, .01, k.mat('#8a4f45', .8), 0, .1, .19, 0);
  root.scale.setScalar(.96);
  return {root, pose(t, walking, calm) {
    const swing = walking * Math.sin(t * 9);
    legs[0].rotation.x = swing * .6; legs[1].rotation.x = -swing * .6;
    arms[0].rotation.x = -swing * .5; arms[1].rotation.x = swing * .5;
    body.position.y = walking * Math.abs(Math.cos(t * 9)) * .05;
    body.scale.y = 1 + (calm ? 0 : Math.sin(t * 2) * .006 * (1 - walking));
    head.rotation.y = calm ? 0 : (1 - walking) * Math.sin(t * .55) * .32;
  }};
}
