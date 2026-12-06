// Desktop: Rohit stays out of the first screen and rises into the side panel as the page scrolls.
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wide = matchMedia('(min-width:1001px)');
const hero = $('.hero'), me = $('.pixel'), slot = $('.pixel-slot'), dock = $('.dock'), contact = $('.contact'), catBtn = $('.catmode');
const RATIO = 554 / 740;
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => n * n * (3 - 2 * n);

// the space the side panel keeps for him
let home = null;
function measure() {
  if (!wide.matches) { home = null; return; }
  const was = dock.style.translate;
  dock.style.translate = 'none';
  const r = slot.getBoundingClientRect();
  dock.style.translate = was;
  const fw = r.width + 50, h = Math.min(r.height, fw * 1.19) * .9;   // a tenth smaller than the space allows
  home = {x: r.left - 20 + (fw - h * RATIO) / 2, y: r.bottom - h};
  me.style.width = `${h * RATIO}px`; me.style.height = `${h}px`;
  // what is left above the halo around his head belongs to the rolling figure
  slot.style.setProperty('--room', `${Math.max(64, r.height - h - (.53 * h * RATIO - .27 * h) - 6)}px`);
}
addEventListener('resize', measure);
wide.addEventListener('change', () => requestAnimationFrame(measure));
document.fonts.ready.then(measure);

let landed = false;
requestAnimationFrame(function loop() {
  requestAnimationFrame(loop);
  if (!wide.matches || !me.classList.contains('travel')) return;
  if (!home) { measure(); return; }
  const t = clamp(scrollY / (hero.offsetHeight * .85));
  const away = clamp((innerHeight * .75 - contact.getBoundingClientRect().top) / (innerHeight * .35));
  const k = calm ? +(t > .5) : smooth(clamp((t - .5) / .45));
  if (k === 1 && !landed) measure();      // the panel may have settled since we last looked
  landed = k === 1;
  const seen = k * (1 - away);
  const y = home.y + (1 - k) * 90;
  me.style.transform = `translate3d(${home.x}px,${y}px,0)`;
  me.style.setProperty('--say', clamp((k - .85) / .15));
  me.style.opacity = seen;
  me.style.visibility = seen > 0 ? 'visible' : 'hidden';
  // the cat toggle rides along in the figure's own corner, a layer above him so its clicks land
  if (catBtn) {
    const w = parseFloat(me.style.width) || 0, h = parseFloat(me.style.height) || 0;
    catBtn.style.transform = `translate3d(${home.x + w - 10}px,${y + h - 44}px,0) translate(-100%,0)`;
    catBtn.style.opacity = seen;
    catBtn.style.visibility = seen > .05 ? 'visible' : 'hidden';
  }
});
measure();
