// The route: one cloud of pixels that rearranges itself into each stop of Rohit's journey.
// Facts come from his résumé. three.js and the map load only when the section is near.
import {projects} from './projects.js?v=24';

const V = '?v=24';
const stops = [
  {tab: 'India', when: '2015 – 2019', where: 'Ahmedabad and Pune, India', title: 'Where it started', big: '2015',
    text: 'A Bachelor of Design in Visual Communication at Unitedworld Institute of Design. In 2018 I designed packaging and campaigns at Therefore Design, for clients including Haldiram’s and Godrej.'},
  {tab: 'TCS', when: '2019 – 2022', where: 'India', title: 'Tata Consultancy Services', big: '2019',
    text: 'Visual and UX designer on enterprise work: campaigns for U.S. Bank, accessible email templates, and the redesign of the Walgreens IC+ renewal interface.',
    facts: [['3', 'years of enterprise design'], ['30%', 'gain in task efficiency on the Walgreens redesign']]},
  {tab: 'The move', when: '2022', where: 'India to Canada', title: 'Then, Canada', big: '2022',
    text: 'I moved to Kingston, Ontario, to go deeper into user experience and digital marketing.'},
  {tab: 'Kingston', when: '2022 – 2024', where: 'Kingston, Ontario', title: 'St. Lawrence College', big: 'UX',
    text: 'Postgraduate studies in UX and Digital Marketing. Along the way: UX research for Teach@SLC and the City of Kingston, and a web design internship at Oat & Mill.',
    work: ['teach-slc', 'city-of-kingston']},
  {tab: 'Studio', when: '2024 onward', where: 'Ontario', title: 'My own studio', big: '2024',
    text: 'Freelance UX, web and brand work: Butterlicious from identity to storefront, Q-Bite’s restaurant website, and the Cambreeze India redesign.',
    work: ['butterlicious', 'qbite', 'cambreeze-india']},
  {tab: 'Leon’s', when: '2026 – now', where: 'Toronto', title: 'Leon’s', big: 'NOW',
    text: 'Multimedia Designer at Leon’s, the Canadian furniture retailer, bringing design and motion together in the city I now call home.',
    work: ['leons-comfortable']},
  {tab: 'Next', when: 'Next stop', where: 'Wherever you are', title: 'Your project', big: 'YOU',
    text: 'Brand, interface, code, motion and 3D, from one person. Tell me where you want to go.', end: true}
];

const root = document.getElementById('journey');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = s => root.querySelector(s);
const HOLD = 7.5;   // seconds on each stop while it plays by itself

root.innerHTML = `
  <p class="jr-big" aria-hidden="true"></p>
  <canvas aria-hidden="true"></canvas>
  <header class="jr-head"><h2>How I got here</h2><p>Drag to turn it. Run your cursor or finger through the pixels.</p></header>
  <div class="jr-card" aria-live="polite"></div>
  <div class="jr-nav">
    <button type="button" class="jr-arrow" data-step="-1" aria-label="Previous stop">&larr;</button>
    <ol>${stops.map((s, i) => `<li><button type="button" data-go="${i}"><i></i><b>${s.tab}</b><small>${s.when}</small></button></li>`).join('')}</ol>
    <button type="button" class="jr-arrow" data-step="1" aria-label="Next stop">&rarr;</button>
  </div>`;

const card = $('.jr-card'), big = $('.jr-big'), tabs = [...root.querySelectorAll('[data-go]')];
let at = 0, auto = !calm, clock = 0, scene = null;

function write() {
  const s = stops[at];
  const work = (s.work || []).map(slug => projects.find(p => p.slug === slug)).filter(Boolean);
  card.innerHTML = `<p class="jr-when">${s.when}<span>${s.where}</span></p><h3>${s.title}</h3><p>${s.text}</p>
    ${s.facts ? `<ul>${s.facts.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>` : ''}
    ${work.length ? `<div class="jr-work">${work.map(p => `<a href="#case/${p.slug}" data-case="${p.slug}"><img src="${p.cover}" alt="" loading="lazy"><span>${p.name}</span></a>`).join('')}</div>` : ''}
    ${s.end ? `<div class="jr-end"><a class="go" href="#contact">Start a conversation</a><a href="../Rohit_Kumar_Resume.pdf" target="_blank" rel="noopener">R&eacute;sum&eacute;</a><a href="https://www.linkedin.com/in/irk215/" target="_blank" rel="noopener">LinkedIn</a></div>` : ''}`;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  big.textContent = s.big; big.classList.remove('in'); void big.offsetWidth; big.classList.add('in');
}
function go(i, byHand) {
  const next = (i + stops.length) % stops.length;
  if (byHand) auto = false;
  clock = 0;
  if (next === at && card.childElementCount) return;
  at = next;
  tabs.forEach((t, j) => { t.setAttribute('aria-current', j === at ? 'step' : 'false'); t.classList.toggle('done', j < at); t.style.removeProperty('--p'); });
  const list = $('ol'), tab = tabs[at];
  list.scrollTo({left: tab.parentNode.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth'});
  write();
  scene?.show(at);
}
tabs.forEach((t, i) => t.addEventListener('click', () => go(i, true)));
root.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => go(at + +b.dataset.step, true)));
root.addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) { e.preventDefault(); go(at + d, true); } });
card.addEventListener('pointerenter', () => card.dataset.held = 1);
card.addEventListener('pointerleave', () => delete card.dataset.held);
card.addEventListener('focusin', () => auto = false);
write();
tabs[0].setAttribute('aria-current', 'step');

// plays by itself while it is on screen, until the visitor takes over
let visible = false, then = 0;
new IntersectionObserver(es => { visible = es.at(-1).intersectionRatio > .5; }, {threshold: [0, .5, .8]}).observe(root);
setInterval(() => {
  const now = performance.now(), dt = Math.min(.5, (now - then) / 1000); then = now;
  if (!auto || !visible || document.hidden || card.dataset.held || document.querySelector('dialog[open]')) return;
  clock += dt;
  tabs[at].style.setProperty('--p', Math.min(1, clock / HOLD));
  if (clock >= HOLD) {
    if (at === stops.length - 2) { go(at + 1); auto = false; } else go(at + 1);
  }
}, 100);

// the 3D stage
const near = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return;
  near.disconnect();
  Promise.all([import(`./vendor/three.js${V}`), import(`./journey-shapes.js${V}`), import(`./journey-stage.js${V}`)])
    .then(([THREE, shapes, stage]) => stage.createStage(THREE, shapes, root, $('canvas'), calm))
    .then(s => { scene = s; s.show(at); root.classList.add('live'); })
    .catch(err => { console.warn('journey stage unavailable', err); root.classList.add('flat'); });
}, {rootMargin: '900px'});
near.observe(root);
