// "How I got here": Rohit's journey as one connected 3D world. Facts come from his résumé and project pages.
// three.js and the models load only when the section is near.
import {projects} from './projects.js?v=27';

const V = '?v=27';
const stops = [
  {tab: 'Ahmedabad', when: '2015 – 2019', where: 'Ahmedabad, India', title: 'Learning to see', big: '2015',
    role: 'Bachelor of Design, Visual Communication',
    text: 'At Unitedworld Institute of Design I learned the foundations I still work from: type, layout, colour and how a picture carries a message.',
    points: ['Visual communication, four years', 'Typography, layout and composition', 'Branding, illustration and packaging'],
    spots: {study: ['The drawing board', 'Four years of design school, from 2015 to 2019.'],
      craft: ['The toolkit', 'Typography, colour theory, layout, illustration and iconography.'],
      city: ['Ahmedabad', 'Where I studied. The carved stone screen is a nod to the city’s famous jali lattices.']}},
  {tab: 'Pune', when: 'May – Oct 2018', where: 'Pune, India', title: 'First real briefs', big: '2018',
    role: 'Visual Designer, Therefore Design',
    text: 'While still studying, I designed for brands that sit on real shelves, including Haldiram’s and Godrej, and saw my work through to print.',
    points: ['Packaging, advertising and promotional material', 'Worked with printers and vendors on tight deadlines', 'Built reusable templates to speed up production'],
    facts: [['15%', 'sales lift during a Haldiram’s campaign I assisted on']],
    spots: {packs: ['Packaging', 'Packs and promotional pieces that stayed true to each brand’s identity.'],
      print: ['At the press', 'I coordinated with printers and vendors to keep production quality high.'],
      campaign: ['In store', 'I helped shape a Haldiram’s campaign: social graphics, posters and in-store displays.']}},
  {tab: 'TCS', when: '2019 – 2022', where: 'Kerala, India', title: 'Design at enterprise scale', big: '2019',
    role: 'Visual and UX Designer, Tata Consultancy Services',
    text: 'Three years on large teams, where design had to be accessible, consistent and measurable, alongside developers, testers and business analysts.',
    points: ['Led campaign design for U.S. Bank communications', 'Redesigned the Walgreens IC+ renewal interface with the team', 'Guided junior designers'],
    facts: [['25%', 'better email open and click rates'], ['30%', 'gain in task efficiency']],
    spots: {email: ['Accessible email', 'Responsive, accessible templates contributed to 25% better open and click-through rates.'],
      renewal: ['Walgreens IC+', 'A core contributor to the renewal interface redesign, built to scale across North America. Task efficiency rose 30%.'],
      bank: ['U.S. Bank', 'Promotional emails, virtual event invitations and executive presentations.'],
      kerala: ['Working in a system', 'With front-end, QA and business teams on performance, accessibility and stability.']}},
  {tab: 'The move', when: '2022', where: 'India to Canada', title: 'Then, Canada', big: '2022',
    role: 'A new country and a new chapter',
    text: 'After three years in the industry I moved to Kingston, Ontario, to go deeper into user experience and digital marketing.',
    points: ['Took four years of design training with me', 'And three years of enterprise experience'],
    spots: {from: ['Leaving India', 'Packed after design school, Pune and three years at TCS.'],
      flight: ['India to Canada', 'The next chapter starts in 2022.'],
      to: ['Landing in Ontario', 'Destination: St. Lawrence College in Kingston.']}},
  {tab: 'College', when: '2022 – 2024', where: 'Kingston, Ontario', title: 'Back to school, with questions', big: 'UX',
    role: 'Postgraduate, User Experience and Digital Marketing',
    text: 'At St. Lawrence College I added the half I was missing: researching what people need, and understanding how a business reaches them.',
    points: ['User interviews, personas and usability testing', 'Information architecture and prototyping', 'Content, social and ads certifications'],
    spots: {program: ['St. Lawrence College', 'Postgraduate studies in User Experience and Digital Marketing, 2022 to 2024.'],
      ux: ['The UX half', 'Discover, define, develop, deliver: research before pixels.'],
      marketing: ['The marketing half', 'Plus LinkedIn content certifications and a Google Ads creative certification.']}},
  {tab: 'Field work', when: '2023 – 2024', where: 'Kingston, Ontario', title: 'First work in Canada', big: '2023',
    role: 'Intern and UX researcher, three teams',
    text: 'I put the studies to work straight away: a food brand’s online store, a college’s support pages and a city’s housing question.',
    points: ['Oat & Mill: identity, 3D packaging and storefront', 'Teach@SLC: student support page redesign', 'City of Kingston: research on student housing'],
    spots: {oat: ['Oat & Mill, 2023', 'Web design intern for a dairy-free ice cream brand: visual identity, 3D packaging and a Wix Studio store.'],
      teach: ['Teach@SLC, 2023', 'Research and redesign of a student support page. The screen shows the project itself.', 'teach-slc'],
      city: ['City of Kingston, 2024', 'Surveys, interviews and usability testing with students looking for housing.', 'city-of-kingston'],
      housing: ['The problem', 'Affordability, access to services, safety, space and rental scams.', 'city-of-kingston']},
    work: ['teach-slc', 'city-of-kingston']},
  {tab: 'Studio', when: '2024 onward', where: 'Ontario', title: 'My own studio', big: '2024',
    role: 'Freelance UX, web and brand designer',
    text: 'One person, from the first conversation to the launched site: brand, packaging, interface and front-end code.',
    points: ['Butterlicious: identity, packaging and online store', 'Q-Bite and Cambreeze India: websites', 'Small businesses across cleaning, concrete and more'],
    facts: [['63%', 'more customers in Butterlicious’s first month']],
    spots: {butter: ['Butterlicious', 'A skincare brand built end to end: identity, packaging, 3D renders and storefront.', 'butterlicious'],
      qbite: ['Q-Bite', 'A website for a Kingston restaurant: menu, hours and ordering links.', 'qbite'],
      cooler: ['Cambreeze India', 'UI/UX redesign and front-end for an air cooler manufacturer.', 'cambreeze-india'],
      small: ['Local businesses', 'Brand and web work for Klaver Concrete, G&J Cleaning and Solarez Cleaning Services.']},
    work: ['butterlicious', 'qbite', 'cambreeze-india']},
  {tab: 'Leon’s', when: '2026 – now', where: 'Toronto', title: 'Leon’s', big: 'NOW',
    role: 'Multimedia Designer',
    text: 'Today I design for the Canadian furniture retailer in Toronto, bringing graphic design, motion and video together.',
    points: ['Multimedia design for a national retailer', 'Motion, video and art direction', 'Based at the Toronto head office'],
    spots: {sofa: ['Furniture, felt', 'The job: make comfort something you can sense through a screen.'],
      reel: ['That’s Comfortable', 'A 2026 commercial ad reel with product storytelling and cinematic pacing.', 'leons-comfortable'],
      shoot: ['Motion and video', 'Premiere Pro, After Effects and art direction.'],
      city: ['Toronto', 'Home base now.']},
    work: ['leons-comfortable']},
  {tab: 'Next', when: 'Next stop', where: 'Wherever you are', title: 'Your project', big: 'YOU',
    role: 'Brand, interface, code, motion and 3D',
    text: 'Everything on this path comes with me to the next one. Tell me where you want to go.',
    points: [], end: true,
    spots: {hello: ['Write to me', 'The quickest way is the contact section below.'], project: ['A blank page', 'This one is yours.']}}
];

const root = document.getElementById('journey');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = s => root.querySelector(s);
const HOLD = 11;   // seconds on each place while it plays by itself

root.innerHTML = `
  <p class="jr-big" aria-hidden="true"></p>
  <canvas aria-hidden="true"></canvas>
  <header class="jr-head"><h2>How I got here</h2><p>Drag to look around. Tap the numbered points to see what each thing was.</p></header>
  <div class="jr-card" aria-live="polite"></div>
  <div class="jr-note" hidden></div>
  <div class="jr-nav">
    <button type="button" class="jr-arrow" data-step="-1" aria-label="Previous place">&larr;</button>
    <ol>${stops.map((s, i) => `<li><button type="button" data-go="${i}"><i></i><b>${s.tab}</b><small>${s.when}</small></button></li>`).join('')}</ol>
    <button type="button" class="jr-arrow" data-step="1" aria-label="Next place">&rarr;</button>
  </div>`;

const card = $('.jr-card'), note = $('.jr-note'), big = $('.jr-big'), tabs = [...root.querySelectorAll('[data-go]')];
let at = 0, auto = !calm, clock = 0, scene = null;
const bySlug = slug => projects.find(p => p.slug === slug);

function write() {
  const s = stops[at];
  const work = (s.work || []).map(bySlug).filter(Boolean);
  card.innerHTML = `<p class="jr-when">${s.when}<span>${s.where}</span></p><h3>${s.title}</h3><p class="jr-role">${s.role}</p><p class="jr-text">${s.text}</p>
    ${s.points.length ? `<ul class="jr-points">${s.points.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
    ${s.facts ? `<dl class="jr-facts">${s.facts.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>` : ''}
    ${work.length ? `<div class="jr-work">${work.map(p => `<a href="#case/${p.slug}" data-case="${p.slug}"><img src="${p.cover}" alt="" loading="lazy"><span>${p.name}</span></a>`).join('')}</div>` : ''}
    ${s.end ? `<div class="jr-end"><a class="go" href="#contact">Start a conversation</a><a href="../Rohit_Kumar_Resume.pdf" target="_blank" rel="noopener">R&eacute;sum&eacute;</a><a href="https://www.linkedin.com/in/irk215/" target="_blank" rel="noopener">LinkedIn</a></div>` : ''}`;
  card.scrollTop = 0;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  big.textContent = s.big; big.classList.remove('in'); void big.offsetWidth; big.classList.add('in');
}
function explain(key) {
  if (!key) { note.hidden = true; return; }
  auto = false;
  const [title, body, slug] = stops[at].spots[key];
  note.innerHTML = `<button type="button" class="jr-x" aria-label="Close">&times;</button><b>${title}</b><p>${body}</p>${slug ? `<a href="#case/${slug}" data-case="${slug}">Open the case study</a>` : ''}`;
  note.hidden = false;
  note.querySelector('.jr-x').onclick = () => scene.pick(null);
}
const openCase = slug => { auto = false; const a = document.createElement('a'); a.href = `#case/${slug}`; a.dataset.case = slug; a.hidden = true; root.append(a); a.click(); a.remove(); };

function go(i, byHand) {
  const next = (i + stops.length) % stops.length;
  if (byHand) auto = false;
  clock = 0;
  if (next === at && card.childElementCount) return;
  at = next;
  tabs.forEach((t, j) => { t.setAttribute('aria-current', j === at ? 'step' : 'false'); t.classList.toggle('done', j < at); t.style.removeProperty('--p'); });
  const list = $('ol'), tab = tabs[at];
  list.scrollTo({left: tab.parentNode.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2, behavior: 'smooth'});
  note.hidden = true;
  write();
  scene?.show(at);
}
tabs.forEach((t, i) => t.addEventListener('click', () => go(i, true)));
root.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => go(at + +b.dataset.step, true)));
root.addEventListener('keydown', e => {
  const d = {ArrowLeft: -1, ArrowRight: 1}[e.key];
  if (d) { e.preventDefault(); go(at + d, true); }
  if (e.key === 'Escape' && !note.hidden) scene.pick(null);
});
for (const el of [card, note]) { el.addEventListener('pointerenter', () => el.dataset.held = 1); el.addEventListener('pointerleave', () => delete el.dataset.held); }
root.addEventListener('pointerdown', e => { if (e.target.closest('canvas,.jr-card,.jr-spot')) auto = false; });
write();
tabs[0].setAttribute('aria-current', 'step');

// plays by itself while it is on screen, until the visitor takes over
let visible = false, then = 0;
new IntersectionObserver(es => { visible = es.at(-1).intersectionRatio > .5; }, {threshold: [0, .5, .8]}).observe(root);
setInterval(() => {
  const now = performance.now(), dt = Math.min(.5, (now - then) / 1000); then = now;
  if (!auto || !visible || !scene || document.hidden || card.dataset.held || document.querySelector('dialog[open]')) return;
  clock += dt;
  tabs[at].style.setProperty('--p', Math.min(1, clock / HOLD));
  if (clock >= HOLD) {
    if (at === stops.length - 2) { go(at + 1); auto = false; } else go(at + 1);
  }
}, 100);

// the 3D world
const near = new IntersectionObserver(es => {
  if (!es.some(e => e.isIntersecting)) return;
  near.disconnect();
  Promise.all([import(`./vendor/three.js${V}`), import(`./journey-sets.js${V}`), import(`./journey-world.js${V}`)])
    .then(([T, sets, world]) => world.createWorld(T, sets, root, $('canvas'), stops, {calm, onSpot: explain, onCase: openCase}))
    .then(w => { scene = w; root.info = w.info; if (at) w.show(at, true); root.classList.add('live'); })
    .catch(err => { console.warn('journey world unavailable', err); root.classList.add('flat'); });
}, {rootMargin: '900px'});
near.observe(root);
