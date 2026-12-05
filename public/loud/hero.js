// Desktop hero. Three jobs: size the name around Rohit's head, carry him into the side panel on scroll,
// and run the lens that shows the build underneath (outlines, measurements, and him in pixels).
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wide = matchMedia('(min-width:1001px)');
const hero = $('.hero'), h1 = $('h1', hero), words = $$(':scope > [data-split]', h1);
const me = $('.pixel'), slot = $('.pixel-slot'), dock = $('.dock'), contact = $('.contact'), bar = $('.stagebar');
const RATIO = 554 / 740;
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => n * n * (3 - 2 * n);

const xray = document.createElement('div');
xray.className = 'xray'; xray.setAttribute('aria-hidden', 'true');
const ring = document.createElement('div');
ring.className = 'lensring'; ring.setAttribute('aria-hidden', 'true');
xray.innerHTML = '<i class="rule"></i><i class="rule"></i><span class="word"></span><span class="word second"></span><i class="box"></i><i class="box"></i><canvas></canvas><code></code><code></code><code></code><code></code>';
hero.append(xray, ring);
const pix = $('canvas', xray), pg = pix.getContext('2d');
const COLS = 96, ROWS = Math.round(COLS / RATIO);
const sample = document.createElement('canvas'); sample.width = COLS; sample.height = ROWS * 2;
const sg = sample.getContext('2d', {willReadFrequently: true});

let H = 0, W = 0, big = {x: 0, y: 0, w: 0, h: 0}, home = null;
function layout() {
  if (!wide.matches) { h1.style.fontSize = ''; hero.removeAttribute('style'); return; }
  const vw = hero.offsetWidth; H = hero.offsetHeight; W = vw;
  const h = Math.round(Math.min(H * .8, vw * .56)), w = Math.round(h * RATIO);
  big = {x: (vw - w) / 2, y: H - h, w, h};
  // the name fills each side of his head
  const gap = w * .37;
  h1.style.fontSize = '100px';
  const longest = Math.max(...words.map(el => el.offsetWidth));
  const size = Math.min((vw / 2 - gap / 2 - 34) / longest * 100, H * .4);
  h1.style.fontSize = `${size}px`;
  hero.style.setProperty('--gap', `${gap}px`);
  // level with his face, but never up under the view switch
  const top = Math.max(bar.offsetTop + bar.offsetHeight + 6, big.y + h * .25 - size * .41);
  hero.style.setProperty('--name-top', `${top}px`);
  me.style.width = `${w}px`; me.style.height = `${h}px`;
  measureDock();
  drawGuides(size);
}

// where he ends up: the space the side panel keeps for him
function measureDock() {
  const was = dock.style.translate;
  dock.style.translate = 'none';
  const r = slot.getBoundingClientRect();
  dock.style.translate = was;
  const fw = r.width + 50, h = Math.min(r.height, fw * 1.19);
  home = {x: r.left - 20 + (fw - h * RATIO) / 2, y: r.bottom - h, h};
}

function drawGuides(size) {
  const base = hero.getBoundingClientRect();
  const [a, b] = $$('.word', xray), boxes = $$('.box', xray), rules = $$('.rule', xray), notes = $$('code', xray);
  const rects = words.map((el, i) => {
    const r = {x: el.offsetLeft + h1.offsetLeft, y: el.offsetTop + h1.offsetTop, w: el.offsetWidth, h: el.offsetHeight};
    const word = i ? b : a;
    word.textContent = el.getAttribute('aria-label');
    word.style.cssText = `left:${r.x}px;top:${r.y}px;font-size:${size}px`;
    boxes[i].style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
    return r;
  });
  if (!base.width) return;
  rules[0].style.top = `${rects[0].y}px`; rules[1].style.top = `${rects[0].y + rects[0].h}px`;
  const put = (n, text, x, y) => { n.textContent = text; n.style.left = `${x}px`; n.style.top = `${y}px`; };
  put(notes[0], `h1 { font-size: ${Math.round(size)}px; line-height: .82 }`, rects[0].x, rects[0].y - 32);
  put(notes[1], 'em { color: #ff5b2e }', rects[1].x + rects[1].w - 170, rects[1].y - 32);
  put(notes[2], `${Math.round(rects[0].w)} × ${Math.round(rects[0].h)}`, rects[0].x, rects[0].y + rects[0].h + 10);
  put(notes[3], 'me: video + WebGL matte\nrebuilt here as pixels', big.x + big.w * .9, rects[0].y + rects[0].h + 12);
  const dpr = Math.min(devicePixelRatio, 1.5);
  pix.width = big.w * dpr; pix.height = big.h * dpr;
  pix.style.cssText = `left:${big.x}px;top:${big.y}px;width:${big.w}px;height:${big.h}px`;
}

// him as square pixels, sampled from the same footage (or the still, if the video isn't playing)
function drawPixels() {
  const video = $('video', me), img = $('img', me);
  sg.clearRect(0, 0, COLS, ROWS * 2);
  const live = video && video.readyState >= 2 && !video.paused;
  if (live) sg.drawImage(video, 0, 0, COLS, ROWS * 2);
  else if (img?.complete && img.naturalWidth) sg.drawImage(img, 0, 0, COLS, ROWS);
  else return;
  const d = sg.getImageData(0, 0, COLS, ROWS * 2).data;
  const alpha = i => live ? d[i + ROWS * COLS * 4] : d[i + 3];
  const light = document.documentElement.dataset.theme === 'light';
  const cell = pix.width / COLS;
  const ink = light ? '#0e0e0f' : '#f2f2f0';
  pg.clearRect(0, 0, pix.width, pix.height);
  for (const edge of [false, true]) {
    pg.fillStyle = edge ? '#ff5b2e' : ink;
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
      const i = (y * COLS + x) * 4;
      if (alpha(i) < 120) continue;
      const rim = alpha(i - 4) < 120 || alpha(i + 4) < 120 || alpha(i - COLS * 4) < 120;
      if (rim !== edge) continue;
      const lum = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
      // a curve that keeps lapels and hair readable in both themes
      const s = cell * (rim ? .8 : .2 + .72 * (light ? (1 - lum) ** 1.5 : lum ** .6));
      pg.fillRect(x * cell + (cell - s) / 2, y * cell + (cell - s) / 2, s, s);
    }
  }
}

// lens: follows the cursor; the Code button opens it across the whole hero
let px = -1, py = -1, x = 0, y = 0, r = 0, code = false, moved = false;
const buttons = $$('.view button');
buttons.forEach(b => b.addEventListener('click', () => {
  code = b.dataset.view === 'code'; moved = true;
  buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
  const k = b.getBoundingClientRect(), base = hero.getBoundingClientRect();
  x = k.left + k.width / 2 - base.left; y = k.top + k.height / 2 - base.top;
}));
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const base = hero.getBoundingClientRect();
  const over = !e.target.closest?.('.bar,.stagebar,.pitch,.latest,.under,.fly,dialog');
  px = over && e.clientY < base.bottom ? e.clientX - base.left : -1; py = e.clientY - base.top;
  moved = true;
});
document.documentElement.addEventListener('pointerleave', () => px = -1);

let last = performance.now(), born = last, painted = 0, docked = null;
addEventListener('resize', () => { layout(); });
wide.addEventListener('change', () => requestAnimationFrame(layout));
document.fonts.ready.then(layout);
requestAnimationFrame(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (!wide.matches || !me.classList.contains('travel')) return;
  if (!home || !W) { layout(); return; }

  // ---- the journey into the side panel ----
  const t = clamp(scrollY / (hero.offsetHeight * .85));
  const away = clamp((innerHeight * .75 - contact.getBoundingClientRect().top) / (innerHeight * .35));
  const k = calm ? +(t > .5) : smooth(clamp((t - .06) / .8));
  if (k === 1 && docked !== true) measureDock();      // the panel may have settled since we last looked
  docked = k === 1;
  const scale = 1 + (home.h / big.h - 1) * k;
  const mx = big.x + (home.x - big.x) * k;
  const my = (H - big.h) + (home.y - (H - big.h)) * k;
  me.style.transform = `translate3d(${mx}px,${my}px,0) scale(${scale})`;
  me.style.setProperty('--inv', 1 / scale);
  me.style.setProperty('--say', clamp((k - .85) / .15));
  me.style.zIndex = k > .5 ? 21 : 5;
  me.style.opacity = 1 - away;
  me.style.visibility = away >= 1 ? 'hidden' : '';

  // ---- the lens ----
  const here = t < .12 && !document.querySelector('dialog[open]');
  let tx = px, ty = py, want = px < 0 ? 0 : Math.min(190, H * .22);
  // a single pass across his face, to show it exists
  const demo = (now - born - 2400) / 2600;
  if (!moved && !calm && demo > 0 && demo < 1) {
    tx = big.x - 60 + (big.w + 120) * smooth(demo); ty = big.y + big.h * .27;
    want = Math.sin(demo * Math.PI) * Math.min(170, H * .2);
  }
  const ease = calm ? 1 : Math.min(1, dt * 11);
  if (code) want = Math.hypot(W, H) * 1.05;
  else if (tx >= 0) {
    if (r < 2) { x = tx; y = ty; }
    x += (tx - x) * ease; y += (ty - y) * ease;
  }
  r += ((here ? want : 0) - r) * (calm ? 1 : Math.min(1, dt * (code || r > 300 ? 5 : 10)));
  const on = here && r > 2;
  xray.classList.toggle('on', on);
  ring.classList.toggle('on', on && r < 300);
  if (!on) return;
  xray.style.setProperty('--r', `${r}px`); xray.style.setProperty('--x', `${x}px`); xray.style.setProperty('--y', `${y}px`);
  ring.style.width = ring.style.height = `${r * 2}px`;
  ring.style.transform = `translate(${x - r}px,${y - r}px)`;
  if (now - painted > 33) { painted = now; drawPixels(); }
});
layout();
