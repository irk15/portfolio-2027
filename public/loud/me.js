// Rohit in the side panel. Every frame is real footage (img/head/), nothing is warped or mirrored.
// The cursor sets a target pose; we walk to it through frames that were filmed next to each other,
// so the head always moves the way it really moved. "Bridges" join two moments that look alike.
import head from './head.js?v=18';

const V = '?v=18';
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

  const want = [0, 0];
  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .24);
    want[0] = dx < 0 ? Math.max(-1, dx / (innerWidth * .55)) : Math.min(1, Math.max(0, dx - 60) / 160);
    want[1] = dy < 0 ? Math.max(-1, dy / (innerHeight * .4)) : Math.min(.6, dy / (innerHeight * .7));
  }, {passive: true});

  const frames = Array.from({length: N}, () => new Image());
  const load = i => { frames[i].src = `img/head/${String(i).padStart(3, '0')}.webp${V}`; return frames[i].decode(); };
  const paint = (a, b, t) => {
    g.clearRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1 - t; g.drawImage(frames[a], 0, 0);
    if (t > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = t; g.drawImage(frames[b], 0, 0); }
  };

  let at = 0, next = 0, t = 0, goal = 0, asked = '', last = 0;
  function pick() {   // frame whose pose is closest to the cursor, preferring ones that are quick to reach
    const {dist, prev} = routes(at);
    let best = at, score = 1e9;
    for (let i = 0; i < N; i++) {
      const [y, p] = head.pose[i];
      const s = Math.hypot(y - want[0], (p - want[1]) * .9) + dist[i] * .0015 + (i === goal ? -.04 : 0);
      if (s < score) { score = s; best = i; }
    }
    goal = best;
    let step = best;
    if (best !== at) while (prev[step] !== at) step = prev[step];
    return [step, dist[best]];
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(3, (now - last) / 16.7 || 1); last = now;
    if (!cv.clientWidth || still) return;
    if (at === next) {
      const key = want.map(v => v.toFixed(2)).join();
      if (key === asked && at === goal) return;
      asked = key;
      next = pick()[0];
      if (next === at) return;
      t = 0;
    }
    const left = routes(next).dist[goal];
    const cost = links[at].find(l => l[0] === next)?.[1] ?? 1;
    t += dt * Math.min(2.4, .3 + left * .09) / cost;   // quick when far, gentle as it arrives
    while (t >= 1 && at !== next) {
      at = next; t -= 1;
      if (at !== goal) next = pick()[0];
    }
    if (at === next) t = 0;
    paint(at, next, Math.min(1, t));
  }

  load(0).then(() => {
    paint(0, 0, 0);
    host.classList.add('ready');
    return Promise.all(frames.map((_, i) => i && load(i)));
  }).then(() => requestAnimationFrame(tick)).catch(() => {});

  return {
    section(name) {
      if (name === section) return;
      section = name;
      if (!busy) speak(lines[name] || lines.start);
    }
  };
}
