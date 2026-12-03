// Rohit in the side panel. Every frame is real footage (img/head/), nothing is warped or mirrored.
// The poses form a small map. Each edge of the map is one unbroken stretch of the take, so gliding
// along it is simply playing the footage, forwards or back, as fast as the cursor asks.
import head from './head.js?v=20';

const V = '?v=20';
const lines = {
  start: "hey, I'm Rohit", about: 'hi! scroll on', skills: 'design + code = me', work: 'have a look',
  words: 'kind words', contact: "let's talk"
};
const pokes = ['ship it!', 'one more tweak...', 'is it centred?', 'coffee first'];

const LAG = .09;      // seconds the head trails the cursor
const TOP = 55;       // fastest playback, frames per second (the take is 30)
const BLEND = .14;    // seconds to dissolve where two stretches of footage meet

// where each pose sits: x = how far to screen-left (0..1), y = up (-1) .. down (1)
const pose = {F: [0, 0], L: [1, 0], UL: [1, -1], U: [0, -1], D: [0, 1], DL: [1, 1]};
const legs = Object.entries(head.legs).map(([name, frames]) => {
  const [a, b] = name.split('-');
  return {a, b, frames, len: frames.length - 1};
});

// shortest distance (in frames) between poses, and the first leg to take
const road = {};
for (const p in pose) road[p] = {[p]: {d: 0}};
for (const l of legs) { road[l.a][l.b] = {d: l.len, via: l}; road[l.b][l.a] = {d: l.len, via: l}; }
for (const k in pose) for (const i in pose) for (const j in pose) {
  const a = road[i][k], b = road[k][j];
  if (a && b && (!road[i][j] || a.d + b.d < road[i][j].d)) road[i][j] = {d: a.d + b.d, via: a.via};
}

export function createMe(host) {
  host.innerHTML = '<p class="say hand"></p><span class="stage"><canvas width="480" height="641" role="img" aria-label="Rohit, looking toward your cursor"></canvas></span>';
  const say = host.querySelector('.say'), cv = host.querySelector('canvas'), g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let section = '', poke = 0, busy;
  const speak = text => { say.textContent = text; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); };
  host.addEventListener('click', () => {
    speak(pokes[poke++ % pokes.length]);
    clearTimeout(busy); busy = setTimeout(() => { busy = null; speak(lines[section] || lines.start); }, 2200);
  });

  let frames = null, raf = 0, last = 0, speed = 0, fade = 0;
  let here = {leg: legs[0], u: 0}, aim = {leg: legs[0], u: 0};
  const want = [0, 0], soft = [0, 0];
  const old = document.createElement('canvas'); old.width = 480; old.height = 641;

  // nearest spot on the map to a wanted pose; leaning to the current leg stops it flip-flopping
  function nearest([x, y]) {
    let best, score = 1e9;
    for (const l of legs) {
      const [ax, ay] = pose[l.a], [bx, by] = pose[l.b], vx = bx - ax, vy = by - ay;
      const k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
      const s = Math.hypot(x - ax - vx * k, y - ay - vy * k) - (l === aim.leg ? .12 : 0);
      if (s < score) { score = s; best = {leg: l, u: Math.round(k * l.len)}; }
    }
    return best;
  }

  // how far to the target, and which end of the current leg leads there
  function route() {
    if (here.leg === aim.leg) return {d: Math.abs(aim.u - here.u), to: aim.u};
    let best = {d: 1e9};
    for (const [end, at] of [[here.leg.a, 0], [here.leg.b, here.leg.len]])
      for (const [entry, inU] of [[aim.leg.a, 0], [aim.leg.b, aim.leg.len]]) {
        if (end !== entry && road[end][entry].via === here.leg) continue;   // that is just the other end
        const d = Math.abs(at - here.u) + road[end][entry].d + Math.abs(aim.u - inU);
        if (d < best.d) best = {d, to: at, end, entry};
      }
    return best;
  }

  function draw() {
    const {leg, u} = here, i = Math.floor(u), t = u - i;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 480, 641);
    g.globalAlpha = 1 - t; g.drawImage(frames[leg.frames[i]], 0, 0);
    g.globalCompositeOperation = 'lighter';     // adds, so a mix of two frames stays solid
    if (t > 0) { g.globalAlpha = t; g.drawImage(frames[leg.frames[i + 1]], 0, 0); }
    if (fade > 0) {                             // dissolve out of the previous stretch
      g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.fillStyle = `rgba(0,0,0,${1 - fade})`; g.fillRect(0, 0, 480, 641);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade; g.drawImage(old, 0, 0);
    }
    g.globalAlpha = 1;
  }

  // step onto another leg at the pose where the two meet
  function hop(leg, at) {
    const c = old.getContext('2d'); c.clearRect(0, 0, 480, 641); c.drawImage(cv, 0, 0);
    here = {leg, u: leg.a === at ? 0 : leg.len}; fade = 1;
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const f = 1 - Math.exp(-dt / LAG);
    soft[0] += (want[0] - soft[0]) * f; soft[1] += (want[1] - soft[1]) * f;
    aim = nearest(soft);

    let r = route();
    const wanted = Math.min(TOP, r.d * 6);                       // quick when far, easing in as it arrives
    speed += (wanted - speed) * (1 - Math.exp(-dt / .1));        // and easing out from rest
    let go = Math.max(speed, 6) * dt;
    for (let n = 0; n < 4 && go > 0 && r.d > 1e-3; n++) {
      const gap = r.to - here.u;
      const move = Math.min(go, Math.abs(gap));
      here.u += Math.sign(gap) * move; go -= move;
      if (Math.abs(r.to - here.u) < 1e-3) {
        here.u = r.to;
        if (here.leg !== aim.leg) {                              // reached the end of this leg
          const {end, entry} = r;
          if (end === entry) hop(aim.leg, entry); else hop(road[end][entry].via, end);
        }
      }
      r = route();
    }
    fade = Math.max(0, fade - dt / BLEND);
    draw();
    const settled = r.d <= 1e-3 && fade === 0 && Math.hypot(want[0] - soft[0], want[1] - soft[1]) < .004;
    if (settled) { speed = 0; last = 0; } else raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (frames && !raf) raf = requestAnimationFrame(tick); };

  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    if (!r.width || still) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .24);
    want[0] = Math.max(0, Math.min(1, (-dx - 20) / (innerWidth * .5)));
    want[1] = dy < 0 ? Math.max(-1, dy / (innerHeight * .35)) : Math.min(1, dy / (innerHeight * .5));
    wake();
  }, {passive: true});

  // bitmaps stay decoded, so no frame has to be unpacked in the middle of a turn
  const load = i => fetch(`img/head/${String(i).padStart(3, '0')}.webp${V}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(createImageBitmap);

  const wide = matchMedia('(min-width:1001px)');   // the panel is hidden on phones, so don't download there
  const begin = () => load(0).then(first => {
    g.drawImage(first, 0, 0);
    host.classList.add('ready');
    return still ? null : Promise.all(Array.from({length: head.count - 1}, (_, i) => load(i + 1)))
      .then(rest => { frames = [first, ...rest]; wake(); });
  }).catch(() => {});
  if (wide.matches) begin(); else wide.addEventListener('change', begin, {once: true});

  return {
    section(name) {
      if (name === section) return;
      section = name;
      if (!busy) speak(lines[name] || lines.start);
    }
  };
}
