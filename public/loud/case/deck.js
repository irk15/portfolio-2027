// Presentation engine shared by the brand case studies: slide counter, keyboard paging, one entrance per slide,
// copyable swatches, flat artwork canvases, the sticker demo and lazy 3D.
import {drawPouchFront, drawPouchBack, drawSmiley, drawLabelFront, drawLabelBand, LABELS, BLUSH, fontsReady, loadImg, tintLogo} from './art.js?v=2';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');

const slides = $$('.s'), count = $('.count'), prog = $('.prog');
const pad = n => String(n).padStart(2, '0');
let cur = 0;
function mark(i) {
  cur = i;
  count.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
  prog.style.width = ((i + 1) / slides.length * 100) + '%';
  document.body.dataset.tone = slides[i].dataset.tone;
}
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(slides.indexOf(e.target)); }), {rootMargin: '-45% 0px -45% 0px'});
const enter = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); enter.unobserve(e.target); } }), {threshold: .2});
slides.forEach(s => { seen.observe(s); enter.observe(s); });
mark(0);

const go = i => slides[Math.max(0, Math.min(slides.length - 1, i))].scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
$$('.step').forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.step)));
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select')) return;
  const k = e.key;
  if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(k) || (k === ' ' && !e.shiftKey && !e.target.closest('button,a'))) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(k) || (k === ' ' && e.shiftKey)) { e.preventDefault(); go(cur - 1); }
  else if (k === 'Home') { e.preventDefault(); go(0); }
  else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  else if (k === 'Escape') location.href = $('.back').href;
});

/* swatches copy their hex */
$$('[data-hex]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.hex); } catch {}
  b.classList.add('copied'); setTimeout(() => b.classList.remove('copied'), 1400);
}));

/* flat artwork, drawn from the same code as the 3D models */
const arts = $$('canvas[data-art]');
if (arts.length) (async () => {
  await fontsReady(['800 40px Montserrat', '700 40px Montserrat', '600 40px Montserrat', '500 40px Montserrat', '500 40px Poppins', '600 40px Poppins', '400 40px Poppins']);
  let logo = null;
  for (const c of arts) {
    const [kind, v] = c.dataset.art.split(':'), g = c.getContext('2d');
    if (kind === 'pouch-front') drawPouchFront(c);
    else if (kind === 'pouch-back') drawPouchBack(c);
    else if (kind === 'label') {
      logo ||= tintLogo(await loadImg(new URL('./img/bl-wordmark.png', import.meta.url).href));
      const W = c.width, H = c.height, band = H * .13;
      g.fillStyle = BLUSH; g.fillRect(0, 0, W, H);
      drawLabelFront(g, W / 2, (H - band) * .05, W * .94, (H - band) * .9, LABELS[v], logo);
      drawLabelBand(g, 0, H - band, W, band, LABELS[v]);
    }
  }
})();

/* the sticker demo: a drop lands, the pads answer */
for (const box of $$('[data-sticker]')) {
  const c = $('canvas', box), g = c.getContext('2d'), say = $('[data-say]', box), btns = $$('[data-test]', box);
  const pale = '#FBEFB0', clear = '#FFE14D', alert = '#FF4FA0';
  let from = [pale, pale], to = [pale, pale], t0 = 0;
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * k).toString(16).padStart(2, '0')).join(''); };
  function paint(now) {
    const k = Math.min(1, (now - t0) / (calm ? 1 : 900)), e = 1 - Math.pow(1 - k, 3);
    g.clearRect(0, 0, c.width, c.height);
    drawSmiley(g, c.width / 2, c.height / 2, c.width * .46, {left: mix(from[0], to[0], e), right: mix(from[1], to[1], e)});
    if (k < 1) requestAnimationFrame(paint);
  }
  const set = (l, r, text) => { from = to.map((x, i) => x); to = [l, r]; t0 = performance.now(); requestAnimationFrame(paint); if (say) say.textContent = text; };
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', x === b));
    box.classList.remove('drop'); void box.offsetWidth; box.classList.add('drop');
    const m = b.dataset.test;
    setTimeout(() => m === 'clear' ? set(clear, clear, 'Both pads stay bright yellow: clear.') : m === 'spiked' ? set(clear, alert, 'One pad turns pink: unsafe. Don’t drink it.') : set(pale, pale, 'Ready for a drop.'), calm ? 0 : 420);
  }));
  requestAnimationFrame(paint);
}

/* 3D loads as its stage comes near */
const stages = $$('[data-3d]');
const near = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return;
  near.unobserve(e.target);
  const m = await import('./pack3d.js?v=2');
  if (e.target.dataset['3d'] === 'pouch') m.mountPouch(e.target);
  else m.mountJar(e.target, $$('[data-label]', e.target.closest('.s')));
}), {rootMargin: '60% 0px'});
stages.forEach(s => near.observe(s));
