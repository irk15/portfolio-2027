// One accent: neon red. Kept as a table so a section can get its own hue later. from section to section. The skills cards keep their own palette.
const root = document.documentElement;
// id: [dark fill, dark text, light fill, light text]
const ONE = ['#e02a38', '#ff5a66', '#c1121f', '#c1121f']; // cherry velvet, the single accent (Vanilla Cream and Sky Powder carry the rest)
const HUES = {hello: ONE, work: ONE, skills: ONE, journey: ONE, words: ONE, contact: ONE};
const ids = Object.keys(HUES);
let here = '';
const apply = () => {
  const light = root.dataset.theme === 'light';
  const [df, dt, lf, lt] = HUES[here || 'hello'];
  const fill = light ? lf : df, ink = light ? lt : dt;
  root.style.setProperty('--hot', fill);
  root.style.setProperty('--hot-ink', ink);
  root.dataset.hot = light ? lt : fill; // what the 3D scenes tint with
  dispatchEvent(new Event('hue'));
};
const pick = () => {
  let id = 'hello';
  for (const k of ids) { const el = document.getElementById(k); if (el && el.getBoundingClientRect().top < innerHeight * .5) id = k; }
  if (id !== here) { here = id; apply(); }
};
let raf = 0;
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pick(); }); }, {passive: true});
new MutationObserver(apply).observe(root, {attributes: true, attributeFilter: ['data-theme']});
pick(); if (!here) { here = 'hello'; } apply();
