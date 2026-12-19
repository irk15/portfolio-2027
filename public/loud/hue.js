// Cool, electric accent that shifts hue from section to section. The skills cards keep their own palette.
const root = document.documentElement;
// id: [dark fill, dark text, light fill, light text]
const HUES = {
  hello:   ['#6f8cff', '#6f8cff', '#9db0ff', '#2b3bd1'],
  work:    ['#a77bff', '#a77bff', '#c4a8ff', '#6a3be0'],
  skills:  ['#3fd0ff', '#3fd0ff', '#8fe3ff', '#0a76b5'],
  journey: ['#4aa8ff', '#4aa8ff', '#9ccfff', '#0a62c9'],
  words:   ['#c27bff', '#c27bff', '#dfb0ff', '#8a2bd6'],
  contact: ['#5b7bff', '#5b7bff', '#a3b4ff', '#2b45d9'],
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
