// each full-screen section settles dead centre in the window when scrolling stops, with a slow eased glide
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const narrow = matchMedia('(max-width:1000px)');
const ids = ['hello', 'about', 'journey', 'skills', 'words'];
const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
let quiet = 0, busy = false, raf = 0, snapped = null;

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // easeInOutCubic
const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
// `markEl`, when given, is what settle() just marked as `snapped`: if the glide gets cut short by the
// visitor's own continued scrolling before it reaches the end, that mark is undone so the section gets
// a fair shot at catching them again instead of silently giving up on them for the rest of this pass
function glide(dist, markEl) {
  busy = true;
  let done = false;
  const from = scrollY, ms = Math.min(1500, 800 + Math.abs(dist) * 1.4), t0 = performance.now();
  const cancel = () => {
    cancelAnimationFrame(raf); busy = false;
    if (!done && markEl && snapped === markEl) snapped = null;
    events.forEach(n => removeEventListener(n, cancel));
  };
  const step = now => {
    const t = Math.min(1, (now - t0) / ms);
    scrollTo({top: from + dist * ease(t), behavior: 'instant'});
    if (t < 1) raf = requestAnimationFrame(step); else { done = true; setTimeout(cancel, 120); }
  };
  raf = requestAnimationFrame(step);
  events.forEach(n => addEventListener(n, cancel, {passive: true}));
}
function settle() {
  if (busy || narrow.matches || document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select')) return;
  const vh = innerHeight;

  // sections taller than the window: caught the moment a fair chunk of the arriving edge is in view,
  // not by winning an area contest against a neighbour, so a fast scroll can't blow past the window
  // for it entirely before things go quiet
  for (const el of secs) {
    const r = el.getBoundingClientRect();
    if (r.height <= vh + 8) continue;
    if (r.bottom <= 0 || r.top >= vh) { if (el === snapped) snapped = null; continue; } // fully out of view: free to re-arm
    if (el === snapped) continue;                                 // already snapped into it this pass: let it scroll freely
    let off = null;
    if (r.top > 0 && r.top < vh * .65) off = r.top;               // arriving from above, over a third in view
    else if (r.bottom < vh && r.bottom > vh * .35) off = r.bottom - vh; // arriving from below
    if (off === null) continue;
    snapped = el;
    if (Math.abs(off) < 3) return;
    glide(off, el);
    return;
  }

  // otherwise: the section holding most of the window settles dead centre
  let best = null, most = 0;
  for (const el of document.querySelectorAll('main section, body > section, .hero, .marquee')) {
    const r = el.getBoundingClientRect(), seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (seen > most) { most = seen; best = el; }
  }
  if (!best || !secs.includes(best) || best.getBoundingClientRect().height > vh + 8) return;
  const r = best.getBoundingClientRect();
  if (most < r.height * .6) return;                               // mostly elsewhere: leave the visitor alone
  const off = r.top + r.height / 2 - vh / 2;
  if (Math.abs(off) < 3) return;
  glide(off);
}
if (!calm) addEventListener('scroll', () => { clearTimeout(quiet); quiet = setTimeout(settle, 140); }, {passive: true});
