// Kind words: all four on the table at once. Dealt from one pile; with a mouse they can be picked up and moved.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse = matchMedia('(hover:hover) and (pointer:fine) and (min-width:1001px)');

// `key` is a phrase lifted word for word from the quote
const people = [
  {img: 'lijo', name: 'Lijo Joseph', role: 'Associate Vice President Design, Air India', url: 'https://www.linkedin.com/in/lijostevejoseph',
    key: 'quick to learn and adapt', quote: "Rohit is an outstanding designer, quick to learn and adapt to new tech. He excels in problem-solving and collaborates seamlessly. With a passion for innovation, he's a valuable asset to any project."},
  {img: 'jessica', name: 'Jessica Bredschneider', role: 'Program Coordinator, St. Lawrence College', url: 'https://www.linkedin.com/in/jessicabredschneider',
    key: 'passion for effective design', quote: "Rohit's passion for effective design is undeniable. His creativity shines through in projects, and his dedication to improving his skills is admirable."},
  {img: 'jayashree', name: 'Jayashree Dhamija', role: 'Senior Product Designer, Matter', url: 'https://www.linkedin.com/in/jayashree-dhamija-aa5a88153',
    key: 'exceptional attention to detail', quote: "I've worked with Rohit, whose exceptional attention to detail and UX skills are outstanding. He's adept at problem-solving and understanding stakeholders, making him a valuable team member."},
  {img: 'gopi', name: 'Gopi Krishna', role: 'Associate Consultant, Tata Consultancy Services', url: 'https://www.linkedin.com/in/gopikrishr',
    key: 'exceeding user expectations', quote: 'Highly skilled UX designer, providing excellent design solutions and exceeding user expectations. I had always appreciated him for the commitment and dedication in delivering designs to stakeholders.'},
];

const section = $('#words'), deck = $('.kwall', section), tidy = $('.tidy', section), hint = $('.hint', section);

deck.innerHTML = people.map(p => {
  const [before, after] = p.quote.split(p.key);
  const head = p.key[0].toUpperCase() + p.key.slice(1);
  return `<figure><div class="by"><img src="img/g-${p.img}.webp" alt="" loading="lazy" decoding="async" draggable="false">
      <figcaption><b>${p.name}</b><span>${p.role}</span></figcaption></div>
    <p class="big" aria-hidden="true">${head}</p>
    <div class="fold"><div><blockquote>${before}<mark>${p.key}</mark>${after}</blockquote>
    <a href="${p.url}" target="_blank" rel="noopener">LinkedIn &#8599;</a></div></div></figure>`;
}).join('');
const cards = $$('figure', deck);

let top = 1, held = null;
function reset() {
  cards.forEach(c => { c.x = c.y = 0; c.style.removeProperty('--x'); c.style.removeProperty('--y'); c.classList.remove('moved'); });
  tidy.hidden = true; hint.hidden = false;
}
tidy.addEventListener('click', reset);
mouse.addEventListener('change', reset);

cards.forEach(card => {
  card.x = card.y = 0;
  card.addEventListener('pointerdown', e => {
    if (!mouse.matches || e.button || e.target.closest('a')) return;
    e.preventDefault();
    const r = card.getBoundingClientRect(), s = section.getBoundingClientRect();
    held = {card, px: e.clientX, py: e.clientY, x: card.x, y: card.y, last: e.clientX,
      // the card stays inside the section
      minX: card.x + s.left - r.left + 8, maxX: card.x + s.right - r.right - 8,
      minY: card.y + s.top - r.top + 8, maxY: card.y + s.bottom - r.bottom - 8};
    card.setPointerCapture(e.pointerId);
    card.classList.add('held'); card.style.zIndex = ++top;
  });
  card.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    if (held?.card === card) {
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      card.x = clamp(held.x + e.clientX - held.px, held.minX, held.maxX);
      card.y = clamp(held.y + e.clientY - held.py, held.minY, held.maxY);
      card.style.setProperty('--x', `${card.x}px`); card.style.setProperty('--y', `${card.y}px`);
      card.style.setProperty('--sway', `${clamp((e.clientX - held.last) * .5, -9, 9)}deg`);
      held.last = e.clientX;
      if (Math.abs(card.x) + Math.abs(card.y) > 6) { card.classList.add('moved'); tidy.hidden = false; hint.hidden = true; }
    } else if (!calm) {
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 8}deg`);
      card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - .5) * -8}deg`);
    }
  });
  const drop = () => { held = null; card.classList.remove('held'); card.style.removeProperty('--sway'); };
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
  card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
});

// one light follows the pointer across all four cards
deck.parentElement.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  cards.forEach(c => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--gx', `${e.clientX - r.left}px`); c.style.setProperty('--gy', `${e.clientY - r.top}px`);
  });
});

// phones: a swipeable row. Every card shows its full words; dots show where you are.
const narrow = matchMedia('(max-width:1000px)');
const dots = document.createElement('div');
dots.className = 'kdots'; dots.setAttribute('role', 'tablist'); dots.setAttribute('aria-label', 'Choose a recommendation');
dots.innerHTML = people.map((p, i) => `<button type="button" role="tab" aria-label="${p.name}"></button>`).join('');
deck.after(dots);
const dotBtns = $$('button', dots);
function mark(i) { dotBtns.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i); }); }
function nearest() {
  const mid = deck.scrollLeft + deck.clientWidth / 2;
  let best = 0, gap = 1e9;
  cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < gap) { gap = d; best = i; } });
  return best;
}
let raf = 0;
deck.addEventListener('scroll', () => { if (!narrow.matches || raf) return; raf = requestAnimationFrame(() => { raf = 0; mark(nearest()); }); }, {passive: true});
dotBtns.forEach((d, i) => d.addEventListener('click', () => {
  const c = cards[i];
  deck.scrollTo({left: c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth'});
}));
narrow.addEventListener('change', () => { deck.scrollLeft = 0; mark(0); });
mark(0);

// the deal
if (!calm) {
  deck.classList.add('wait');
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    deck.classList.remove('wait');
    const phone = narrow.matches;
    cards.forEach((c, i) => {
      const dx = phone ? 0 : deck.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
      const dy = phone ? 40 : deck.clientHeight / 2 - (c.offsetTop + c.offsetHeight / 2) + 60;
      c.animate([{translate: `${dx}px ${dy}px`, rotate: `${(i - 1.5) * (phone ? 0 : 9)}deg`, opacity: 0}, {opacity: 1, offset: .35}, {}],
        {duration: 950, delay: i * 130, easing: 'cubic-bezier(.2,.8,.15,1)', fill: 'backwards'});
    });
  }, {threshold: .12});
  seen.observe(deck);
}
