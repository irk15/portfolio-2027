// Accent built on Pantone 2027 Aqua Splash (#85CED1), shifting through its harmonies from section to section. The skills cards keep their own palette.
const root = document.documentElement;
// id: [dark fill, dark text, light fill, light text]
const HUES = {
  hello:   ['#85ced1', '#85ced1', '#85ced1', '#1f7f84'], // Aqua Splash
  work:    ['#f09a86', '#f09a86', '#f4b9ab', '#b5472f'], // its complement, soft coral
  skills:  ['#e8c878', '#e8c878', '#efd9a0', '#8a6a12'], // sand
  journey: ['#5cc1c4', '#5cc1c4', '#85ced1', '#13696e'], // deep sea
  words:   ['#b4e0cf', '#b4e0cf', '#c9ebdd', '#2f7a5e'], // sea foam
  contact: ['#85ced1', '#85ced1', '#85ced1', '#1f7f84'], // Aqua Splash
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
