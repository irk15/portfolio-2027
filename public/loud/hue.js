// Multicolour accent that shifts hue from section to section. The skills cards keep their own palette.
const root = document.documentElement;
// id: [dark fill, dark text, light fill, light text]
const HUES = {
  hello:   ['#5b7bff', '#5b7bff', '#9db0ff', '#2b3bd1'], // electric blue
  work:    ['#ff5fa8', '#ff5fa8', '#ffa3cf', '#c4125f'], // hot pink
  skills:  ['#ffb020', '#ffb020', '#ffd27a', '#a86500'], // amber
  journey: ['#2fe0a0', '#2fe0a0', '#8ff0cb', '#087a52'], // mint green
  words:   ['#b07bff', '#b07bff', '#d4b8ff', '#7a2bd6'], // violet
  contact: ['#ff6a4d', '#ff6a4d', '#ffab9a', '#c2331a'], // coral
};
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
