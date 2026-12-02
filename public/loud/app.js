// Page behaviour: travelling menu, theme, work grid, case studies, quotes, quick menu.
import {createMascot} from './mascot.js?v=10';
import {projects} from './projects.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const root = document.documentElement;
document.body.classList.add('js');

const sections = [['work', 'Work'], ['about', 'About'], ['words', 'Words'], ['contact', 'Contact']];
$$('.bar nav, .dock nav, .fly').forEach(n => n.innerHTML = sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join(''));
const socials = [['LinkedIn', 'https://www.linkedin.com/in/irk215/'], ['Behance', 'https://www.behance.net/rk215'], ['GitHub', 'https://github.com/irk15'], ['Instagram', 'https://www.instagram.com/irk215']];
$$('.socials').forEach(n => n.innerHTML = socials.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(''));

// theme: dark <-> white, wiping out from the button that was pressed
function label() {
  const light = root.dataset.theme === 'light', next = light ? 'Dark' : 'White';
  $$('.theme').forEach(b => { b.setAttribute('aria-label', `Switch to ${next.toLowerCase()} theme`); b.title = `${next} theme`; const s = $('span', b); if (s) s.textContent = next; });
  $('meta[name=theme-color]').content = light ? '#f4f4f3' : '#161718';
}
function flip() {
  const light = root.dataset.theme !== 'light';
  light ? root.dataset.theme = 'light' : delete root.dataset.theme;
  try { localStorage.setItem('loud-theme', light ? 'light' : 'dark'); } catch {}
  label();
}
$$('.theme').forEach(b => b.addEventListener('click', () => {
  if (!document.startViewTransition || calm) return flip();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(flip).ready.then(() => root.animate(
    {clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`]},
    {duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)'})).catch(() => {});
}));
label();


// the name assembles once, letter by letter
$$('[data-split]').forEach(el => {
  let i = 0;
  el.innerHTML = el.textContent.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
});

// the menu travels: top bar -> side panel, driven by scroll position
const wide = matchMedia('(min-width:1001px)');
const heroSide = $$('.face, .intro');
const fly = $('.fly'), flyers = $$('a', fly), from = $$('.bar nav a'), to = $$('.dock nav a');
const mascot = createMascot($('.pixel'));
let path = [];
function measureMenu() {
  if (!wide.matches) return;
  $('.dock').style.translate = 'none';
  path = from.map((a, i) => {
    const s = a.getBoundingClientRect(), e = to[i].getBoundingClientRect();
    return {x0: s.left, y0: s.top + scrollY, x1: e.left, y1: e.top, k: e.height / s.height};
  });
}
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => n * n * (3 - 2 * n);
function placeMenu(t, away) {
  path.forEach((p, i) => {
    // each item leaves a little after the one before it; the last one in the row goes first
    const start = (path.length - 1 - i) * .1;
    let k = smooth(clamp((t - start) / .6));
    if (calm) k = t > .5 ? 1 : 0;
    const x = p.x0 + (p.x1 - p.x0) * k;
    const y = p.y0 + (p.y1 - p.y0) * (k * k * .6 + k * .4); // sweeps sideways first, then drops
    const scale = 1 + (p.k - 1) * k;
    const tilt = Math.sin(k * Math.PI) * 9;
    flyers[i].style.transform = `translate3d(${x}px,${y}px,0) rotate(${tilt}deg) scale(${scale})`;
  });
  fly.style.opacity = 1 - away;
  fly.style.visibility = away >= 1 ? 'hidden' : '';
}


// scroll: land the menu in the side panel and let the smoke step back while reading
const dock = $('.dock'), hero = $('.hero'), smoke = $('#aurora');
addEventListener('resize', measureMenu);
document.fonts.ready.then(measureMenu); measureMenu();
requestAnimationFrame(function loop() {
  const y = scrollY, vh = innerHeight;
  const t = clamp(y / (hero.offsetHeight * .85));
  const clearing = wide.matches ? 1 - clamp(t / .3) : 1;
  heroSide.forEach(el => { el.style.opacity = clearing; el.style.visibility = clearing ? '' : 'hidden'; });
  const alpha = clamp((t - .55) / .45);
  dock.style.opacity = alpha;
  dock.style.visibility = alpha > 0 ? 'visible' : 'hidden';
  dock.style.translate = `0 ${(1 - alpha) * 30}px`;
  dock.inert = alpha < .9;
  placeMenu(t, 0);
  const end = clamp(1 - (document.getElementById('contact').getBoundingClientRect().top / vh));
  smoke.style.opacity = Math.min(.999, Math.max(1 - clamp(y / vh) * .75, end)); // below 1 keeps it on its own layer

  let current = '';
  for (const [id] of sections) if (document.getElementById(id).getBoundingClientRect().top < vh * .5) current = id;
  if (y + vh > root.scrollHeight - 40) current = 'contact';
  $$('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + current));
  mascot.section(current || 'start');
  requestAnimationFrame(loop);
});

/* work: six picks first, everything or one category on request */
const picks = ['butterlicious', 'cambreeze-india', 'loblaws-kiosk', 'grande-deodorant', 'cheetos-x-fifa', 'finofo-explainer'];
const cats = ['Selected', 'Branding', 'Web', 'UX', 'Advertising', 'Motion', '3D & Code', 'All'];
const grid = $('.grid'), filters = $('.filters'), more = $('.more');
const order = [...picks.map(s => projects.find(p => p.slug === s)).filter(Boolean), ...projects.filter(p => !picks.includes(p.slug))];
grid.innerHTML = order.map(p => `<button type="button" class="tile" data-slug="${p.slug}">
  <span class="shot"><img src="${p.cover}" alt="" loading="lazy"></span>
  <span class="name">${p.name}</span><span class="meta">${p.cat}, ${p.year}</span></button>`).join('');
const tiles = $$('.tile', grid);
filters.innerHTML = cats.map(c => `<button type="button" data-cat="${c}" aria-pressed="false">${c}</button>`).join('');
function show(cat, animate = true) {
  $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  let n = 0;
  tiles.forEach((t, i) => {
    const p = order[i];
    t.hidden = !(cat === 'All' || (cat === 'Selected' ? picks.includes(p.slug) : p.cat === cat));
    if (!t.hidden) n++;
  });
  more.textContent = cat === 'All' ? 'Show selected only' : `See all ${projects.length} projects`;
  more.dataset.cat = cat === 'All' ? 'Selected' : 'All';
  $('#result').textContent = `${n} projects shown`;
  if (animate && !calm) grid.animate([{opacity: 0}, {opacity: 1}], {duration: 350, easing: 'ease-out'});
}
filters.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.cat); });
more.addEventListener('click', () => { show(more.dataset.cat); if (more.dataset.cat === 'All') $('#work').scrollIntoView(); });
show('Selected', false);

/* case study */
const box = $('.case');
let index = 0, opener = null;
function fill(i) {
  index = (i + projects.length) % projects.length;
  const p = projects[index];
    box.innerHTML = `<div class="tools"><button type="button" data-step="-1" aria-label="Previous project">&larr;</button><button type="button" data-step="1" aria-label="Next project">&rarr;</button><button type="button" data-close aria-label="Close">&#10005;</button></div>
    <img class="cover" src="${p.cover}" alt="${p.name}">
    <div class="body"><p class="kind">${p.cat}</p><h2>${p.name}</h2><p class="lead">${p.summary}</p>
    <dl><div><dt>Year</dt><dd>${p.year}</dd></div><div><dt>Role</dt><dd>${p.role}</dd></div><div><dt>Tools</dt><dd>${p.tools.join(', ')}</dd></div></dl>
    <div class="story"><div><h3>Problem</h3><p>${p.problem}</p></div><div><h3>Process</h3><p>${p.process}</p></div><div><h3>Outcome</h3><p>${p.outcome}</p></div></div>
    ${p.gallery.map(g => `<figure><img src="${g.src}" alt="${g.alt}" loading="lazy"><figcaption>${g.caption}</figcaption></figure>`).join('')}
    <div class="links">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} &#8599;</a>`).join('')}</div></div>`;
  box.scrollTop = 0;
  history.replaceState(null, '', '#case/' + p.slug);
}
function open(slug, from) {
  const i = projects.findIndex(p => p.slug === slug);
  if (i < 0) return;
  opener = from || null;
  const img = from?.querySelector('img');
  const go = () => { if (img) img.style.viewTransitionName = ''; fill(i); if (!box.open) box.showModal(); root.style.overflow = 'hidden'; };
  if (!img || !document.startViewTransition || calm) return go();
  img.style.viewTransitionName = 'case-cover'; // the thumbnail grows into the case header
  document.startViewTransition(go);
}
box.addEventListener('close', () => { root.style.overflow = ''; history.replaceState(null, '', location.pathname + location.search); opener?.focus({preventScroll: true}); });
box.addEventListener('click', e => {
  if (e.target === box || e.target.closest('[data-close]')) return box.close();
  const s = e.target.closest('[data-step]');
  if (s) fill(index + +s.dataset.step);
});
box.addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) fill(index + d); });
grid.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) open(t.dataset.slug, t); });
if (location.hash.startsWith('#case/')) open(location.hash.slice(6));


/* kind words: one voice at a time */
const voices = [
  ['jayashree', 'Jayashree Dhamija', 'Senior Product Designer, Matter', "I've worked with Rohit, whose exceptional attention to detail and UX skills are outstanding. He's adept at problem-solving and understanding stakeholders, making him a valuable team member.", 'https://www.linkedin.com/in/jayashree-dhamija-aa5a88153'],
  ['lijo', 'Lijo Joseph', 'Associate Vice President Design, Air India', "Rohit is an outstanding designer, quick to learn and adapt to new tech. He excels in problem-solving and collaborates seamlessly. With a passion for innovation, he's a valuable asset to any project.", 'https://www.linkedin.com/in/lijostevejoseph'],
  ['gopi', 'Gopi Krishna', 'Associate Consultant, Tata Consultancy Services', 'Highly skilled UX designer, providing excellent design solutions and exceeding user expectations. I had always appreciated him for the commitment and dedication in delivering designs to stakeholders.', 'https://www.linkedin.com/in/gopikrishr'],
  ['jessica', 'Jessica Bredschneider', 'Program Coordinator, St. Lawrence College', "Rohit's passion for effective design is undeniable. His creativity shines through in projects, and his dedication to improving his skills is admirable.", 'https://www.linkedin.com/in/jessicabredschneider']
];
const who = $('.who'), quote = $('.quote blockquote');
who.innerHTML = voices.map(([f, n], i) => `<button type="button" data-i="${i}" aria-pressed="false"><img src="img/g-${f}.webp" alt=""><span>${n}</span></button>`).join('');
who.insertAdjacentHTML('afterend', '<p class="role"></p>');
function speak(i) {
  const [, name, role, text, url] = voices[i];
  quote.textContent = `\u201c${text}\u201d`;
  $('.role').innerHTML = `${role}. <a class="link" href="${url}" target="_blank" rel="noopener">${name.split(' ')[0]} on LinkedIn</a>`;
  $$('button', who).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (!calm) quote.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 400, easing: 'ease-out'});
}
who.addEventListener('click', e => { const b = e.target.closest('button'); if (b) speak(+b.dataset.i); });
speak(0);

let hide;
addEventListener('click', async e => {
  if (!e.target.closest('.copy')) return;
  const toast = $('#toast'), mail = 'rohit.socialenza@gmail.com';
  try { await navigator.clipboard.writeText(mail); toast.textContent = 'Email copied'; } catch { toast.textContent = mail; }
  toast.classList.add('show'); clearTimeout(hide); hide = setTimeout(() => toast.classList.remove('show'), 2200);
});

/* quick menu: Ctrl or Cmd + K */
const pal = $('.palette'), input = $('input', pal), list = $('ul', pal);
const jump = id => () => document.getElementById(id).scrollIntoView();
const actions = [
  ...[['Top', 'hello'], ['Work', 'work'], ['About', 'about'], ['Kind words', 'words'], ['Contact', 'contact']].map(([t, id]) => [t, 'Section', jump(id)]),
  ['Jazz on / off', 'Action', () => $('.music').click()],
  ['Switch theme', 'Action', () => $('.theme').click()],
  ['Copy email', 'Action', () => $('.dock .copy').click()],
  ['Open résumé', 'Action', () => window.open('../Rohit_Kumar_Resume.pdf', '_blank', 'noopener')],
  ...projects.map(p => [p.name, p.cat, () => open(p.slug)])
];
let hits = [], pick = 0;
function draw() {
  const q = input.value.trim().toLowerCase();
  hits = actions.filter(a => (a[0] + ' ' + a[1]).toLowerCase().includes(q));
  pick = Math.max(0, Math.min(pick, hits.length - 1));
  list.innerHTML = hits.map((a, i) => `<li><button type="button" data-i="${i}" aria-selected="${i === pick}">${a[0]}<span>${a[1]}</span></button></li>`).join('');
  list.querySelector('[aria-selected=true]')?.scrollIntoView({block: 'nearest'});
}
const run = i => { const a = hits[i]; if (!a) return; pal.close(); a[2](); };
const openPal = () => { if (box.open || pal.open) return; input.value = ''; pick = 0; draw(); pal.showModal(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); } });
input.addEventListener('input', () => { pick = 0; draw(); });
input.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick = (pick + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % (hits.length || 1); draw(); }
  if (e.key === 'Enter') { e.preventDefault(); run(pick); }
});
list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) run(+b.dataset.i); });
pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });
