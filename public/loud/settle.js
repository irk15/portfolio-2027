// the hero settles dead centre in the window when scrolling stops, with a slow eased glide.
// everything after it (about onward) is owned by pager.js now, which locks the scroll and
// swaps sections itself, so this no longer needs to watch for them.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const narrow = matchMedia('(max-width:1000px)');
const ids = ['hello'];
const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
let quiet = 0, busy = false, raf = 0;

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // easeInOutCubic
const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
function stop() {
  cancelAnimationFrame(raf); busy = false;
  events.forEach(n => removeEventListener(n, stop));
}
function glide(dist) {
  busy = true;
  const from = scrollY, ms = Math.min(1500, 800 + Math.abs(dist) * 1.4), t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / ms);
    scrollTo({top: from + dist * ease(t), behavior: 'instant'});
    if (t < 1) raf = requestAnimationFrame(step); else setTimeout(stop, 120);
  };
  raf = requestAnimationFrame(step);
  events.forEach(n => addEventListener(n, stop, {passive: true}));
}
function settle() {
  if (busy || narrow.matches || document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select')) return;
  const vh = innerHeight;
  // the section holding most of the window
  let best = null, most = 0;
  for (const el of document.querySelectorAll('main section, body > section, .hero, .marquee')) {
    const r = el.getBoundingClientRect(), seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (seen > most) { most = seen; best = el; }
  }
  if (!best || !secs.includes(best)) return;
  const r = best.getBoundingClientRect();
  if (r.height > vh + 8) return;                                  // taller than the window: scroll it freely
  if (most < r.height * .6) return;                               // mostly elsewhere: leave the visitor alone
  const off = r.top + r.height / 2 - vh / 2;
  if (Math.abs(off) < 3) return;
  glide(off);
}
if (!calm) addEventListener('scroll', () => { clearTimeout(quiet); quiet = setTimeout(settle, 140); }, {passive: true});
