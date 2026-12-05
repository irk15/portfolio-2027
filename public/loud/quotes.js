// Kind words: the people orbit what they said. Drag to spin them, pick a face, or let it turn by itself.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// `key` is a phrase lifted word for word from the quote
const people = [
  {img: 'jayashree', name: 'Jayashree Dhamija', role: 'Senior Product Designer, Matter', url: 'https://www.linkedin.com/in/jayashree-dhamija-aa5a88153',
    key: 'exceptional attention to detail', quote: "I've worked with Rohit, whose exceptional attention to detail and UX skills are outstanding. He's adept at problem-solving and understanding stakeholders, making him a valuable team member."},
  {img: 'lijo', name: 'Lijo Joseph', role: 'Associate Vice President Design, Air India', url: 'https://www.linkedin.com/in/lijostevejoseph',
    key: 'quick to learn and adapt', quote: "Rohit is an outstanding designer, quick to learn and adapt to new tech. He excels in problem-solving and collaborates seamlessly. With a passion for innovation, he's a valuable asset to any project."},
  {img: 'gopi', name: 'Gopi Krishna', role: 'Associate Consultant, Tata Consultancy Services', url: 'https://www.linkedin.com/in/gopikrishr',
    key: 'exceeding user expectations', quote: 'Highly skilled UX designer, providing excellent design solutions and exceeding user expectations. I had always appreciated him for the commitment and dedication in delivering designs to stakeholders.'},
  {img: 'jessica', name: 'Jessica Bredschneider', role: 'Program Coordinator, St. Lawrence College', url: 'https://www.linkedin.com/in/jessicabredschneider',
    key: 'passion for effective design', quote: "Rohit's passion for effective design is undeniable. His creativity shines through in projects, and his dedication to improving his skills is admirable."}
];

const section = $('#words'), orbit = $('.orbit', section), glass = $('.glass', orbit), quotes = $('.quotes', orbit),
  faces = $('.faces', orbit), rings = $('.rings', orbit), [ringA, ringB] = $$('ellipse', rings), timer = $('.timer', rings);
const N = people.length, STEP = Math.PI * 2 / N, HOLD = 7;
const mod = (a, n) => ((a % n) + n) % n;

quotes.innerHTML = people.map((p, i) => {
  // every word is its own piece so the quote can come into focus word by word
  const start = p.quote.indexOf(p.key), end = start + p.key.length;
  let at = 0, n = 0;
  const words = p.quote.split(' ').map(w => {
    const from = at; at += w.length + 1;
    return `<span class="${from >= start && from < end ? 'key' : ''}" style="--i:${n++}">${w}</span>`;
  }).join(' ');
  return `<figure id="said-${i}" role="tabpanel"><blockquote>${words}</blockquote>
    <figcaption><b>${p.name}</b><span>${p.role}</span><a href="${p.url}" target="_blank" rel="noopener">LinkedIn &#8599;</a></figcaption></figure>`;
}).join('');
faces.innerHTML = people.map((p, i) => `<button type="button" role="tab" aria-controls="said-${i}" aria-label="${p.name}">
  <img src="img/g-${p.img}.webp" alt="" loading="lazy" decoding="async" draggable="false"><span>${p.name.split(' ')[0]}</span></button>`).join('');
const figures = $$('figure', quotes), buttons = $$('button', faces);

let rx = 400, ry = 200, cx = 0, cy = 0;
function size() {
  const w = orbit.clientWidth, h = orbit.clientHeight;
  cx = w / 2; cy = glass.offsetTop + glass.offsetHeight / 2;
  rx = Math.min(w / 2 - (w > 700 ? 80 : 34), glass.offsetWidth / 2 + (w > 700 ? 170 : 0));
  ry = h - cy - 78;
  // phones have no room beside the card, so the orbit flattens and sits under it
  if (w <= 700) { cy = glass.offsetTop + glass.offsetHeight + 34; rx = w / 2 - 40; ry = h - cy - 56; }
  rings.setAttribute('viewBox', `0 0 ${w} ${h}`);
  [[ringA, 1], [ringB, 1.13]].forEach(([e, k]) => {
    e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('rx', rx * k); e.setAttribute('ry', ry * k);
  });
  // the timer starts under whoever is speaking
  timer.setAttribute('d', `M${cx} ${cy + ry}A${rx} ${ry} 0 1 1 ${cx} ${cy - ry}A${rx} ${ry} 0 1 1 ${cx} ${cy + ry}`);
  place();
}

let rot = 0, vel = 0, target = 0, at = -1, clock = 0, drag = null, over = false, moved = 0;

function place() {
  buttons.forEach((b, i) => {
    const a = i * STEP + rot, near = (Math.cos(a) + 1) / 2;       // 1 at the front, 0 round the back
    const x = cx + Math.sin(a) * rx, y = cy + Math.cos(a) * ry;
    b.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) scale(${(.55 + near * .55).toFixed(3)})`;
    b.style.zIndex = near > .45 ? 4 : 1;
    b.style.opacity = (.45 + near * .55).toFixed(3);
  });
}

function say(i) {
  if (i === at) return;
  at = i; clock = 0;
  figures.forEach((f, k) => f.classList.toggle('on', k === i));
  buttons.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
}
// turn the shortest way so that person i comes to the front
function go(i) {
  const want = -i * STEP;
  target = rot + mod(want - rot + Math.PI, Math.PI * 2) - Math.PI;
  say(mod(i, N));
  run();
}

buttons.forEach((b, i) => b.addEventListener('click', e => { if (e.detail === 0 || moved < 8) go(i); }));
faces.addEventListener('keydown', e => {
  const step = {ArrowRight: 1, ArrowLeft: -1}[e.key];
  if (step) { go(at + step); buttons[at].focus(); }
});

orbit.addEventListener('pointerdown', e => {
  if (e.target.closest('a')) return;
  drag = {x: e.clientX, rot, last: e.clientX, t: performance.now()};
  moved = 0; vel = 0; run();
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  moved = Math.max(moved, Math.abs(dx));
  if (moved < 8) return;
  const now = performance.now();
  vel = (e.clientX - drag.last) / Math.max(8, now - drag.t) * 1000 / rx;
  drag.last = e.clientX; drag.t = now;
  rot = drag.rot + dx / rx * 1.2;
  say(mod(Math.round(-rot / STEP), N));
});
function release() {
  if (!drag) return;
  drag = null;
  if (moved >= 8) {
    const i = Math.round(-(rot + Math.max(-1.2, Math.min(1.2, vel * .18))) / STEP);   // a flick carries on
    target = -i * STEP; say(mod(i, N));
  }
}
addEventListener('pointerup', release); addEventListener('pointercancel', release);

// the card leans toward the pointer and catches its light
orbit.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || calm) return;
  const r = glass.getBoundingClientRect();
  const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
  glass.style.setProperty('--ry', `${Math.max(-.7, Math.min(.7, dx)) * 7}deg`);
  glass.style.setProperty('--rx', `${Math.max(-.7, Math.min(.7, dy)) * -7}deg`);
  glass.style.setProperty('--gx', `${(dx + .5) * 100}%`);
  glass.style.setProperty('--gy', `${(dy + .5) * 100}%`);
});
orbit.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') over = true; });
orbit.addEventListener('pointerleave', () => { over = false; glass.style.removeProperty('--rx'); glass.style.removeProperty('--ry'); });

// runs only while the section is on screen
let visible = false, running = false, then = 0;
function run() { if (!running && visible) { running = true; then = performance.now(); requestAnimationFrame(frame); } }
function frame(now) {
  if (!visible) { running = false; return; }
  const dt = Math.min(.033, (now - then) / 1000); then = now;
  if (!drag || moved < 8) {
    if (calm) rot = target;
    else { vel += ((target - rot) * 55 - vel * 11) * dt; rot += vel * dt; }
    if (!over && !drag && !calm && !faces.matches(':focus-within')) {
      clock += dt;
      if (clock >= HOLD) go(at + 1);
    }
  }
  timer.style.strokeDashoffset = 1 - Math.min(1, clock / HOLD);
  place();
  requestAnimationFrame(frame);
}

new ResizeObserver(size).observe(orbit);
document.fonts.ready.then(size);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && at < 0) { size(); rot = calm ? 0 : -2.6; target = 0; say(0); }   // arrive with a spin
  run();
}, {threshold: .25}).observe(section);
