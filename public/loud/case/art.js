// Flat artwork for the two packaging pieces, drawn in code so the same art feeds the flat spec slides and the 3D models.

export const fontsReady = list => Promise.all(list.map(f => document.fonts.load(f).catch(() => null)));
export const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

const track = (g, px) => { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/* ---------------- SpikeShields ---------------- */

// the mark: a wine glass whose bowl is a shield; box is the glass height
export function drawGlass(g, x, y, h, {line = '#fff', fill = '#FF6FB0', lw = h * .055} = {}) {
  const w = h * .62, P = (px, py) => [x + px * w, y + py * h];
  const bowl = [[.12, .03], [.88, .03], [1, .18], [.97, .43], [.5, .66], [.03, .43], [0, .18]];
  g.save();
  g.beginPath();
  bowl.forEach(([a, b], i) => { const [px, py] = P(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath();
  g.save(); g.clip();
  g.fillStyle = fill;
  g.beginPath();
  const [lx, ly] = P(0, .33);
  g.moveTo(lx - 4, ly);
  g.bezierCurveTo(...P(.3, .27), ...P(.6, .38), ...P(1.04, .3));
  g.lineTo(...P(1.04, .8)); g.lineTo(...P(-.04, .8)); g.closePath(); g.fill();
  g.restore();
  g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath();
  bowl.forEach(([a, b], i) => { const [px, py] = P(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(...P(.5, .66)); g.lineTo(...P(.5, .96)); g.moveTo(...P(.2, .97)); g.lineTo(...P(.8, .97)); g.stroke();
  g.restore();
}

function blobs(g, W, H, u, seed = 3) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 3 ? 'rgba(206,40,120,.55)' : 'rgba(255,128,190,.45)';
    g.beginPath();
    g.ellipse(r() * W, 380 * u + r() * (H - 380 * u), (120 + r() * 230) * u, (80 + r() * 160) * u, r() * 3, 0, 7);
    g.fill();
  }
}
function pinkBase(g, W, H, u) {
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#F65AA4'); gr.addColorStop(1, '#E8428F');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  blobs(g, W, H, u);
}
function seals(g, W, H, u) {
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2 * u;
  for (let x = 8 * u; x < W; x += 14 * u) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 46 * u); g.moveTo(x, H - 40 * u); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.28)';
  [[0, 1], [W, -1]].forEach(([x, d]) => { g.beginPath(); g.moveTo(x, 84 * u); g.lineTo(x + d * 22 * u, 96 * u); g.lineTo(x, 108 * u); g.fill(); });
}
function icon(g, kind, cx, cy, s, col) {
  g.save(); g.translate(cx, cy); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * .075; g.lineCap = g.lineJoin = 'round';
  if (kind === 'rapid') {
    g.beginPath(); g.arc(0, 0, s * .36, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * s * .38, Math.sin(a) * s * .38); g.lineTo(Math.cos(a) * s * .5, Math.sin(a) * s * .5); g.stroke(); }
    g.beginPath(); g.moveTo(s * .05, -s * .22); g.lineTo(-s * .1, s * .03); g.lineTo(s * .07, s * .03); g.lineTo(-s * .06, s * .24); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * (.62 + i * .05), -s * .14 + i * s * .14); g.lineTo(-s * (.82 + i * .05), -s * .14 + i * s * .14); g.stroke(); }
  } else if (kind === 'discreet') {
    g.beginPath(); g.moveTo(-s * .48, 0); g.quadraticCurveTo(0, -s * .42, s * .48, 0); g.quadraticCurveTo(0, s * .42, -s * .48, 0); g.stroke();
    g.beginPath(); g.arc(0, 0, s * .14, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-s * .4, -s * .36); g.lineTo(s * .4, s * .36); g.stroke();
  } else {
    g.beginPath(); g.moveTo(0, -s * .46); g.lineTo(s * .38, -s * .3); g.lineTo(s * .34, s * .1); g.quadraticCurveTo(s * .2, s * .36, 0, s * .48); g.quadraticCurveTo(-s * .2, s * .36, -s * .34, s * .1); g.lineTo(-s * .38, -s * .3); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(-s * .14, 0); g.lineTo(-s * .02, s * .13); g.lineTo(s * .17, -s * .1); g.stroke();
  }
  g.restore();
}
export function drawSmiley(g, cx, cy, r, {left = '#FBEFB0', right = '#FBEFB0'} = {}) {
  const gr = g.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r);
  gr.addColorStop(0, '#FFC24A'); gr.addColorStop(1, '#F2880F');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  [[-.36, left], [.36, right]].forEach(([dx, c]) => {
    g.fillStyle = c; g.beginPath(); g.arc(cx + dx * r, cy - .26 * r, r * .27, 0, 7); g.fill();
    g.setLineDash([r * .05, r * .04]); g.strokeStyle = 'rgba(60,40,10,.5)'; g.lineWidth = r * .02; g.stroke(); g.setLineDash([]);
  });
  g.strokeStyle = '#14100c'; g.lineWidth = r * .08; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy + r * .02, r * .52, .22 * Math.PI, .78 * Math.PI); g.stroke();
}

export function drawPouchFront(c) {
  const W = c.width, H = c.height, g = c.getContext('2d'), u = W / 1000;
  pinkBase(g, W, H, u);
  // the black header, ending in a soft wave: the drink line
  const top = g.createLinearGradient(0, 0, W, 0); top.addColorStop(0, '#0A0A0E'); top.addColorStop(.5, '#17171D'); top.addColorStop(1, '#0A0A0E');
  g.fillStyle = top; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0);
  for (let x = W; x >= 0; x -= 10) g.lineTo(x, 468 * u + Math.sin(x / W * Math.PI * 3 + .6) * 22 * u);
  g.closePath(); g.fill();
  seals(g, W, H, u);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `600 ${30 * u}px Montserrat`; track(g, 2 * u);
  g.fillText('DRINK SPIKE TEST', W / 2, 128 * u);
  g.setLineDash([12 * u, 10 * u]); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3 * u;
  g.beginPath(); g.moveTo(40 * u, 168 * u); g.lineTo(W - 40 * u, 168 * u); g.stroke(); g.setLineDash([]);
  drawGlass(g, 118 * u, 220 * u, 200 * u, {fill: '#FF79B4'});
  g.textAlign = 'left'; track(g, -1 * u); g.font = `500 ${104 * u}px Montserrat`; g.fillStyle = '#fff';
  g.fillText('Spike', 268 * u, 312 * u); g.fillText('Shields', 268 * u, 418 * u);
  // on the pink
  g.fillStyle = '#121216'; g.font = `800 ${78 * u}px Montserrat`; track(g, -1 * u);
  g.fillText('DRINK SPIKE TEST', 70 * u, 620 * u);
  rr(g, 70 * u, 660 * u, 96 * u, 92 * u, 10 * u); g.fill();
  g.strokeStyle = '#121216'; g.lineWidth = 5 * u; rr(g, 166 * u, 662 * u, 430 * u, 88 * u, [0, 10 * u, 10 * u, 0]); g.stroke();
  g.fillStyle = '#fff'; g.font = `800 ${62 * u}px Montserrat`; g.textAlign = 'center'; g.fillText('10', 118 * u, 728 * u);
  g.fillStyle = '#121216'; g.font = `700 ${46 * u}px Montserrat`; track(g, 1 * u); g.fillText('TEST STICKERS', 381 * u, 722 * u);
  [['rapid', 'RAPID', 150], ['discreet', 'DISCREET', 330], ['reliable', 'RELIABLE', 510]].forEach(([k, t, x]) => {
    icon(g, k, x * u, 860 * u, 86 * u, '#121216');
    g.font = `600 ${28 * u}px Montserrat`; g.fillText(t, x * u, 948 * u);
  });
  drawSmiley(g, 790 * u, 880 * u, 150 * u);
  g.fillStyle = '#0D0D12'; rr(g, 230 * u, 1090 * u, 540 * u, 78 * u, 12 * u); g.fill();
  g.fillStyle = '#fff'; g.font = `600 ${30 * u}px Montserrat`; track(g, 1.5 * u); g.fillText('YOUR NIGHT. YOUR SAFETY.', W / 2, 1141 * u);
  track(g, 0);
}

export function drawPouchBack(c) {
  const W = c.width, H = c.height, g = c.getContext('2d'), u = W / 1000;
  pinkBase(g, W, H, u);
  g.fillStyle = '#0D0D12'; g.fillRect(0, 0, W, 210 * u);
  seals(g, W, H, u);
  g.fillStyle = '#fff'; g.font = `800 ${58 * u}px Montserrat`; g.textAlign = 'left'; track(g, 1 * u);
  g.fillText('HOW IT WORKS', 70 * u, 150 * u);
  const steps = [['Drop it', 'Place a drop or two of your drink on each circle.'], ['Check it', 'Watch for a colour shift on any circle.'], ['Trust it', "If it changes, or something feels off, don't drink it."]];
  steps.forEach(([t, d], i) => {
    const y = (330 + i * 190) * u;
    g.fillStyle = '#121216'; g.beginPath(); g.arc(110 * u, y - 18 * u, 44 * u, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 ${44 * u}px Montserrat`; g.fillText(String(i + 1), 110 * u, y - 2 * u);
    g.textAlign = 'left'; g.fillStyle = '#121216'; g.font = `800 ${52 * u}px Montserrat`; g.fillText(t.toUpperCase(), 180 * u, y - 4 * u);
    g.font = `500 ${30 * u}px Montserrat`; track(g, 0); g.fillText(d, 180 * u, y + 44 * u); track(g, 1 * u);
  });
  g.fillStyle = 'rgba(255,255,255,.9)'; rr(g, 70 * u, 900 * u, 860 * u, 210 * u, 18 * u); g.fill();
  [['#FFE14D', 'Bright yellow means clear.'], ['#FF4FA0', 'Pink or deep orange means unsafe.']].forEach(([col, t], i) => {
    const y = (970 + i * 80) * u;
    g.fillStyle = col; g.beginPath(); g.arc(122 * u, y - 12 * u, 24 * u, 0, 7); g.fill();
    if (i) { g.fillStyle = '#FF7A1A'; g.beginPath(); g.arc(172 * u, y - 12 * u, 24 * u, 0, 7); g.fill(); }
    g.fillStyle = '#121216'; g.font = `600 ${32 * u}px Montserrat`; track(g, 0); g.fillText(t, (i ? 216 : 166) * u, y);
  });
  drawGlass(g, 70 * u, 1190 * u, 110 * u, {line: '#121216', fill: '#121216'});
  g.fillStyle = '#121216'; g.font = `600 ${50 * u}px Montserrat`; g.fillText('Spike Shields', 160 * u, 1270 * u);
  g.font = `500 ${24 * u}px Montserrat`; g.textAlign = 'right'; g.fillText('Built for real nights out, not laboratories.', W - 70 * u, 1270 * u);
}

/* ---------------- Butterlicious ---------------- */

export const LABELS = {
  cloud: {name: 'CLOUD BUTTER', kind: 'BODY BUTTER', pill: '#E2AD5B', pillInk: '#2A1715', band: '#E8A94A', bandInk: '#2A1715', size: '16 OZ'},
  monster: {name: 'MONSTER RUB', kind: 'CLOUD BUTTER', pill: '#4F7A35', pillInk: '#fff', band: '#4F7A35', bandInk: '#fff', size: '4.5 OZ'},
  scrub: {name: 'BODY SCRUB', kind: 'SCRUB', pill: '#C08A78', pillInk: '#fff', band: '#C9A08F', bandInk: '#2A1715', size: '8 OZ'},
  soap: {name: 'AFRICAN BLACK SOAP', kind: 'BODY WASH', pill: '#B4604A', pillInk: '#fff', band: '#B4604A', bandInk: '#fff', size: '500 ML'},
  hair: {name: 'HERBAL HAIR GROWTH OIL', kind: 'HAIR OIL', pill: '#D8BFA9', pillInk: '#2A1715', band: '#D8BFA9', bandInk: '#2A1715', size: '3.4 OZ'}
};
export const BLUSH = '#F3DFD6', COCOA_INK = '#2A1715';

let tinted = null;
export function tintLogo(img, col = COCOA_INK) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function sprig(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.strokeStyle = 'rgba(95,36,36,.16)'; g.lineWidth = 2.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(10, 60, 0, 0); g.stroke();
  for (let i = 0; i < 5; i++) { const yy = 20 + i * 20; g.beginPath(); g.ellipse(12, yy, 14, 6, -.6, 0, 7); g.stroke(); g.beginPath(); g.ellipse(-10, yy + 8, 12, 5, .6, 0, 7); g.stroke(); }
  g.restore();
}
// the front panel of a label, centred on cx; w and h are the panel size
export function drawLabelFront(g, cx, top, w, h, v, logo) {
  const s = h / 600, L = logo;
  sprig(g, cx - w * .4, top + 120 * s, s * 1.2, false); sprig(g, cx + w * .4, top + 120 * s, s * 1.2, true);
  if (L) { const lh = 150 * s, lw = lh * L.width / L.height; g.drawImage(L, cx - lw / 2, top + 36 * s, lw, lh); }
  g.fillStyle = COCOA_INK; g.textAlign = 'center';
  const lines = v.name.length > 14 ? v.name.replace(/ (\S+)$/, '\n$1').split('\n') : [v.name];
  let fs = (lines.length > 1 ? 62 : 78) * s; g.font = `500 ${fs}px Poppins`;
  while (Math.max(...lines.map(t => g.measureText(t).width)) > w * .86) { fs *= .95; g.font = `500 ${fs}px Poppins`; }
  lines.forEach((t, i) => g.fillText(t, cx, top + (lines.length > 1 ? 262 + i * 66 : 290) * s));
  const py = top + (lines.length > 1 ? 352 : 330) * s;
  g.font = `500 ${30 * s}px Poppins`; const pw = g.measureText(v.kind).width + 48 * s;
  g.fillStyle = v.pill; rr(g, cx - pw / 2, py, pw, 50 * s, 10 * s); g.fill();
  g.fillStyle = v.pillInk; g.fillText(v.kind, cx, py + 36 * s);
  g.fillStyle = COCOA_INK; g.font = `600 ${27 * s}px Poppins`; g.fillText('All Natural', cx, top + 452 * s);
  g.font = `400 ${27 * s}px Poppins`; g.fillText('Handmade with Love', cx, top + 490 * s);
}
export function drawLabelBand(g, x, y, w, h, v) {
  g.fillStyle = v.band; g.fillRect(x, y, w, h);
  g.fillStyle = v.bandInk; g.font = `600 ${h * .42}px Poppins`; g.textAlign = 'center'; g.fillText(v.size, x + w / 2, y + h * .66);
}
// the whole wrap for the 3D jar: front centred, details on the sides, seam at the back
export function drawLabelWrap(c, v, logo) {
  const W = c.width, H = c.height, g = c.getContext('2d');
  g.fillStyle = BLUSH; g.fillRect(0, 0, W, H);
  const band = H * .13, ph = H - band, pw = W * .26;
  drawLabelFront(g, W / 2, 0, pw, ph, v, logo);
  g.fillStyle = v.band; g.fillRect(0, ph, W, band);
  g.fillStyle = v.bandInk; g.font = `600 ${band * .42}px Poppins`; g.textAlign = 'center';
  [.5, .2, .8].forEach(f => g.fillText(v.size, W * f, ph + band * .66));
  g.fillStyle = COCOA_INK; g.textAlign = 'left';
  const side = (x, rows) => rows.forEach(([w, t], i) => { g.font = `${w} ${H * .042}px Poppins`; g.fillText(t, x, H * (.26 + i * .075)); });
  side(W * .63, [[600, 'Handmade in Ontario, Canada'], [400, 'Natural skincare,'], [400, 'cruelty free.'], [400, 'Made with love'], [400, 'in Canada.']]);
  side(W * .27, [[600, 'Butter up, glow up.'], [400, 'From nature to your skin,'], [400, 'glow with grace.'], [400, 'Love your skin'], [400, 'the natural way.']]);
}
