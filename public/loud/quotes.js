// Kind words: each person's strongest phrase, set huge. Letters drop away and new ones spring in
// as the voice changes. It moves on by itself; hovering holds it, and anyone can be picked.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// `big` is a phrase lifted word for word from the quote, split into the lines it is shown on
const people = [
  {img: 'jayashree', name: 'Jayashree Dhamija', role: 'Senior Product Designer, Matter', url: 'https://www.linkedin.com/in/jayashree-dhamija-aa5a88153',
    big: ['exceptional', 'attention to detail'], quote: "I've worked with Rohit, whose exceptional attention to detail and UX skills are outstanding. He's adept at problem-solving and understanding stakeholders, making him a valuable team member."},
  {img: 'lijo', name: 'Lijo Joseph', role: 'Associate Vice President Design, Air India', url: 'https://www.linkedin.com/in/lijostevejoseph',
    big: ['quick to learn', 'and adapt'], quote: "Rohit is an outstanding designer, quick to learn and adapt to new tech. He excels in problem-solving and collaborates seamlessly. With a passion for innovation, he's a valuable asset to any project."},
  {img: 'gopi', name: 'Gopi Krishna', role: 'Associate Consultant, Tata Consultancy Services', url: 'https://www.linkedin.com/in/gopikrishr',
    big: ['exceeding user', 'expectations'], quote: 'Highly skilled UX designer, providing excellent design solutions and exceeding user expectations. I had always appreciated him for the commitment and dedication in delivering designs to stakeholders.'},
  {img: 'jessica', name: 'Jessica Bredschneider', role: 'Program Coordinator, St. Lawrence College', url: 'https://www.linkedin.com/in/jessicabredschneider',
    big: ['passion for', 'effective design'], quote: "Rohit's passion for effective design is undeniable. His creativity shines through in projects, and his dedication to improving his skills is admirable."}
];

const section = $('#words'), said = $('.said', section), quotes = $('.quotes', section), who = $('.who', section);
quotes.innerHTML = people.map((p, i) => {
  const phrase = p.big.join(' ');
  return `<figure id="said-${i}" role="tabpanel"><blockquote>&ldquo;${p.quote.replace(phrase, `<mark>${phrase}</mark>`)}&rdquo;</blockquote>
    <figcaption><b>${p.name}</b>, ${p.role}. <a href="${p.url}" target="_blank" rel="noopener">LinkedIn &#8599;</a></figcaption></figure>`;
}).join('');
who.innerHTML = people.map((p, i) => `<button type="button" role="tab" aria-controls="said-${i}">
  <img src="img/g-${p.img}.webp" alt="" loading="lazy" decoding="async"><span><b>${p.name}</b><small>${p.role}</small></span><i></i></button>`).join('');
const figures = $$('figure', quotes), tabs = $$('button', who);

// one size for every phrase, so the page never jumps
function fit() {
  const probe = document.createElement('span');
  probe.className = 'probe';
  said.append(probe);
  const widest = Math.max(...people.flatMap(p => p.big).map(line => { probe.textContent = line; return probe.offsetWidth; }));
  probe.remove();
  const style = getComputedStyle(said);
  const room = said.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (widest) said.style.setProperty('--big', `${Math.floor(Math.min(room / widest * 100, innerHeight * .2, 190))}px`);
}
new ResizeObserver(fit).observe(said);
document.fonts.ready.then(fit);

let at = -1;
function setPhrase(lines) {
  const old = $$('.phrase', said);
  old.forEach(el => {
    if (calm) return el.remove();
    el.classList.add('leaving');
    $$('i', el).forEach((c, i) => c.animate(
      [{}, {transform: `translateY(${60 + Math.random() * 70}px) rotate(${(Math.random() - .5) * 70}deg)`, opacity: 0}],
      {duration: 420, delay: i * 8, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards'}));
    setTimeout(() => el.remove(), 800);
  });
  const next = document.createElement('p');
  next.className = 'phrase';
  next.innerHTML = lines.map(line => `<span>${line.split(' ').map(w => `<b>${[...w].map(c => `<i>${c}</i>`).join('')}</b>`).join(' ')}</span>`).join('');
  said.append(next);
  if (!calm) $$('i', next).forEach((c, i) => c.animate(
    [{transform: 'translateY(-.55em) rotate(-14deg) scaleY(1.25)', opacity: 0}, {transform: 'none', opacity: 1}],
    {duration: 650, delay: (old.length ? 260 : 0) + i * 22, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards'}));
}

function show(i) {
  i = (i + people.length) % people.length;
  if (i === at) return;
  at = i;
  setPhrase(people[i].big);
  figures.forEach((f, k) => f.classList.toggle('on', k === i));
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
}

tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
who.addEventListener('keydown', e => {
  const step = {ArrowRight: 1, ArrowLeft: -1}[e.key];
  if (step) { show(at + step); tabs[at].focus(); }
});
// the bar under the active person is the timer
who.addEventListener('animationend', e => { if (e.target.tagName === 'I') show(at + 1); });

// swipe across the big words or the quote
let from = null;
[said, quotes].forEach(el => {
  el.addEventListener('pointerdown', e => from = [e.clientX, e.clientY]);
  el.addEventListener('pointerup', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    from = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
  });
});

new IntersectionObserver(([e]) => {
  section.classList.toggle('seen', e.isIntersecting);
  if (e.isIntersecting && at < 0) show(0);
}, {threshold: .35}).observe(section);
