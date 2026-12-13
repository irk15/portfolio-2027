// The phone experience: the playable words first, a thumb-reach tab bar, and long lists folded up.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const narrow = matchMedia('(max-width:1000px)');

// one figure, two homes
const me = $('.pixel');
// phones: he shows up in About, after the first scroll. Desktop: a free layer that rises into the side panel (hero.js).
const place = () => { me.classList.toggle('travel', !narrow.matches); if (narrow.matches) { me.removeAttribute('style'); $('.me-home').append(me); } else document.body.append(me); };
narrow.addEventListener('change', place); place();

// a small round button in the corner, instead of a tab bar eating a strip of the
// screen the whole time you're reading. tap it for a full sheet with every section,
// your current one picked out, plus the same socials/email the desktop dock shows.
const items = [['work', 'Work'], ['skills', 'Skills'], ['journey', 'Journey'], ['words', 'Words'], ['contact', 'Contact']];

const btn = document.createElement('button');
btn.className = 'menu-btn';
btn.type = 'button';
btn.setAttribute('aria-label', 'Open menu');
btn.setAttribute('aria-expanded', 'false');
btn.innerHTML = '<i></i><i></i><i></i>';

// same design language as the side panel on the web version: logo + time on top, the
// three disciplines, socials, a two-column section list, then email, radio and theme.
const menu = document.createElement('div');
menu.className = 'menu-sheet';
menu.setAttribute('role', 'dialog');
menu.setAttribute('aria-modal', 'true');
menu.setAttribute('aria-label', 'Sections');
menu.inert = true;
menu.innerHTML = `
  <div class="mdtop">
    <a href="#hello" data-to="hello" class="mdname" aria-label="Rohit Kumar, back to top"><i class="rk" aria-hidden="true"></i></a>
    <p class="mdwhen"><b class="mdtime" aria-label="Local time in Toronto"></b><small>Toronto</small></p>
    <p class="mdtag"><b>Design <i>/</i> Motion <i>/</i> Code</b></p>
  </div>
  <div class="socials"></div>
  <nav>${items.map(([id, t], i) => `<a href="#${id}" data-to="${id}"><i>0${i + 1}</i>${t}</a>`).join('')}</nav>
  <div class="menu-foot"><button class="copy mail" type="button">rohit.socialenza@gmail.com</button><button class="mbtn" data-proxy=".dock .music" type="button" aria-label="Radio"><i class="mbars" aria-hidden="true"><b></b><b></b><b></b><b></b></i></button><button class="mbtn" data-proxy=".dock .theme" type="button" aria-label="Switch theme"><i class="mdot" aria-hidden="true"></i></button></div>`;
document.body.append(btn, menu);

// app.js already wired up every <nav> on the page before this one existed, and
// `.socials` the same way - so this nav and this socials row fill themselves in
const socials = [['LinkedIn', 'https://www.linkedin.com/in/irk215/'], ['Behance', 'https://www.behance.net/rk215'], ['Instagram', 'https://www.instagram.com/irk215']];
$('.socials', menu).innerHTML = socials.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} &#8599;</a>`).join('');

const openMenu = () => { menu.classList.add('show'); menu.inert = false; btn.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); document.body.classList.add('menu-open'); };
const closeMenu = () => { menu.classList.remove('show'); menu.inert = true; btn.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); };
btn.addEventListener('click', () => menu.classList.contains('show') ? closeMenu() : openMenu());
menu.addEventListener('click', e => {
  const p = e.target.closest('[data-proxy]');
  if (p) { document.querySelector(p.dataset.proxy)?.click(); return; }
  if (e.target === menu || e.target.closest('nav a, .mdname')) closeMenu();
});
const tick = () => { const t = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit', hour12: false}).format(new Date()); const el = menu.querySelector('.mdtime'); if (el) el.textContent = t; };
tick(); setInterval(tick, 15000);
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// which section is current (app.js's own 'nav a.on' pass goes by its desktop section
// ids, which don't line up with this menu's Home/About items, so this one is separate)
const mark = () => {
  let here = 'hello';
  for (const id of ['work', 'skills', 'journey', 'words', 'contact']) if (document.getElementById(id).getBoundingClientRect().top < innerHeight * .5) here = id;
  $$('a', menu).forEach(a => a.classList.toggle('on', a.dataset.to === here));
};
addEventListener('scroll', mark, {passive: true}); mark();
