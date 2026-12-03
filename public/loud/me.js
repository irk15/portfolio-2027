// Rohit in the side panel. Every frame is real footage (img/head/), nothing is warped or mirrored.
// When the cursor comes to rest we walk, once, through frames that were filmed next to each other,
// so the head moves the way it really moved. "Bridges" join two moments that look alike.
import head from './head.js?v=19';

const V = '?v=19';
const lines = {
  start: "hey, I'm Rohit", about: 'hi! scroll on', skills: 'design + code = me', work: 'have a look',
  words: 'kind words', contact: "let's talk"
};
const pokes = ['ship it!', 'one more tweak...', 'is it centred?', 'coffee first'];
const N = head.pose.length;
const links = Array.from({length: N}, (_, i) => [i - 1, i + 1].filter(j => j >= 0 && j < N).map(j => [j, 1]));
for (const [a, b] of head.bridges) { links[a].push([b, 2]); links[b].push([a, 2]); }

// shortest way from frame `from` to every other frame
function routes(from) {
  const dist = new Array(N).fill(1e9), prev = new Array(N).fill(-1), done = new Array(N).fill(false);
  dist[from] = 0;
  for (let k = 0; k < N; k++) {
    let u = -1;
    for (let i = 0; i < N; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
    done[u] = true;
    for (const [v, w] of links[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  return {dist, prev};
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

  // He doesn't chase the cursor: once it rests for a moment, he turns there in one eased move.
  const REST = 180;
  const want = [0, 0];
  let frames = [], at = 0, goal = 0, move = null, wait;

  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    if (!r.width || still) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .24);
    want[0] = dx < 0 ? Math.max(-1, dx / (innerWidth * .55)) : Math.min(1, Math.max(0, dx - 60) / 160);
    want[1] = dy < 0 ? Math.max(-1, dy / (innerHeight * .4)) : Math.min(.6, dy / (innerHeight * .7));
    clearTimeout(wait); wait = setTimeout(turn, REST);
  }, {passive: true});

  const gap = (i, y, p) => Math.hypot(head.pose[i][0] - y, (head.pose[i][1] - p) * .9);

  function turn() {
    if (frames.length < N) return;
    const {dist, prev} = routes(at);
    let best = at, score = 1e9;
    for (let i = 0; i < N; i++) {
      const s = gap(i, ...want) + dist[i] * .0015;   // closest pose, preferring a short way there
      if (s < score) { score = s; best = i; }
    }
    // ignore nudges too small to be worth a movement
    if (best === goal || gap(goal, ...want) - gap(best, ...want) < .1) return;
    goal = best;
    const path = [best];
    while (path[0] !== at) path.unshift(prev[path[0]]);
    const moving = !!move;
    if (move) cancelAnimationFrame(move);
    const time = Math.min(1000, Math.max(500, 300 + path.length * 24));
    let run = 0, before = 0;
    const ease = moving ? k => 1 - (1 - k) ** 3                       // already turning: carry on, then settle
      : k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;         // from rest: soft start, soft stop
    const step = now => {
      // a hiccup on a busy page slows the turn a touch instead of making him jump
      if (before) run += Math.min(40, now - before);
      before = now;
      const k = Math.min(1, run / time);
      const i = path[Math.round(ease(k) * (path.length - 1))];
      if (i !== at) { at = i; paint(i); }
      move = k < 1 ? requestAnimationFrame(step) : null;
    };
    move = requestAnimationFrame(step);
  }

  const paint = i => { g.clearRect(0, 0, cv.width, cv.height); g.drawImage(frames[i], 0, 0); };
  // bitmaps stay decoded, so no frame has to be unpacked in the middle of a turn
  const load = i => fetch(`img/head/${String(i).padStart(3, '0')}.webp${V}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(createImageBitmap);

  const wide = matchMedia('(min-width:1001px)');   // the panel is hidden on phones, so don't download there
  const begin = () => load(0).then(first => {
    frames = [first]; paint(0);
    host.classList.add('ready');
    return still ? null : Promise.all(Array.from({length: N - 1}, (_, i) => load(i + 1)))
      .then(rest => { frames.push(...rest); turn(); });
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
