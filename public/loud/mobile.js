// The phone experience: Rohit on the first screen, a thumb-reach tab bar, and long lists folded up.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const narrow = matchMedia('(max-width:1000px)');

// one figure, two homes
const me = $('.pixel');
// phones: under the name. Desktop: a free layer that travels from the hero into the side panel (hero.js).
const place = () => { me.classList.toggle('travel', !narrow.matches); if (narrow.matches) { me.removeAttribute('style'); $('.me-home').append(me); } else document.body.append(me); };
narrow.addEventListener('change', place); place();

// tab bar
const icons = {
  hello: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  skills: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  work: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  journey: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1-4 4-6 7-6s6 2 7 6"/>',
  contact: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>'
};
const tabs = document.createElement('div');
tabs.className = 'tabs';
tabs.setAttribute('role', 'navigation');
tabs.setAttribute('aria-label', 'Sections');
tabs.innerHTML = [['hello', 'Home'], ['journey', 'About'], ['skills', 'Skills'], ['work', 'Work'], ['contact', 'Contact']]
  .map(([id, t]) => `<a href="#${id}" data-to="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>${t}</a>`).join('');
document.body.append(tabs);
const mark = () => {
  let here = 'hello';
  for (const id of ['about', 'skills', 'work', 'contact']) if (document.getElementById(id).getBoundingClientRect().top < innerHeight * .5) here = id === 'about' ? 'journey' : id;
  $$('a', tabs).forEach(a => a.dataset.to === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
addEventListener('scroll', mark, {passive: true}); mark();

// first screen: say what he does and give the thumb two ways in
const intro = document.createElement('div');
intro.className = 'intro';
intro.innerHTML = '<a class="go" href="#work">See my work</a><a href="#contact">Say hello</a>';
const what = document.createElement('p');
what.className = 'what';
what.textContent = 'Designer who codes, based in Toronto';
$('.hero h1').after(what);
$('.hero').append(intro);

// contact: a real "write to me" button and the social links, which leave the first screen on phones
const ask = $('.ask');
const extra = document.createElement('div');
extra.className = 'reach';
extra.innerHTML = `<a class="write" href="mailto:rohit.socialenza@gmail.com">Write to me</a><div class="socials">${$('.under .socials').innerHTML}</div>`;
$('.mail', ask).after(extra);

// skills fold into a list you can open one at a time
const skills = $$('.skills article');
const open = (a, on) => { a.classList.toggle('open', on); $('h3', a).setAttribute('aria-expanded', on); };
function fold() {
  skills.forEach((a, i) => {
    const h = $('h3', a);
    if (narrow.matches) { h.setAttribute('role', 'button'); h.tabIndex = 0; open(a, i === 0); }
    else { h.removeAttribute('role'); h.removeAttribute('tabindex'); h.removeAttribute('aria-expanded'); a.classList.remove('open'); }
  });
}
skills.forEach(a => {
  const toggle = () => {
    if (!narrow.matches) return;
    const on = !a.classList.contains('open');
    skills.forEach(o => open(o, o === a && on));
    if (on && a.getBoundingClientRect().top < 70) a.scrollIntoView({block: 'start'});
  };
  $('h3', a).addEventListener('click', toggle);
  $('h3', a).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
});
narrow.addEventListener('change', fold); fold();

// projects: two to a row, a handful first
const grid = $('.grid'), more = document.createElement('button');
more.type = 'button'; more.className = 'more';
grid.after(more);
const FIRST = 8;
let all = false;
function trim() {
  const live = $$('.tile', grid).filter(t => !t.hidden);
  live.forEach((t, i) => t.classList.toggle('later', !all && i >= FIRST));
  more.hidden = live.length <= FIRST;
  more.textContent = all ? 'Show fewer' : `Show all ${live.length} projects`;
}
more.addEventListener('click', () => { all = !all; trim(); if (!all) $('#projects').scrollIntoView(); });
$('.filters').addEventListener('click', () => { all = false; trim(); });
trim();
