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
  </div>
  <p class="mdtag">Design <i>/</i> Motion <i>/</i> Code</p>
  <div class="socials"></div>
  <nav>${items.map(([id, t], i) => `<a href="#${id}" data-to="${id}"><i>0${i + 1}</i><span>${t}</span><svg viewBox="0 0 24 24" width="20" height="20" class="go" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>`).join('')}</nav>
  <div class="menu-foot">
    <button class="copy mail" type="button"><span>rohit.socialenza@gmail.com</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg></button>
    <button class="mbtn" data-proxy=".dock .music" type="button" aria-label="Radio"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4M8 6v12M12 3v18M16 8v8M20 11v2"/></svg><span>Radio</span></button>
    <button class="mbtn" data-proxy=".dock .theme" type="button" aria-label="Switch theme"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg><span>Theme</span></button>
  </div>`;
document.body.append(btn, menu);

// app.js already wired up every <nav> on the page before this one existed, and
// `.socials` the same way - so this nav and this socials row fill themselves in
const SI = {'LinkedIn': `<path d="M6.5 9.5v8M6.5 6.2v.1M11 17.5v-8m0 3.2c0-1.9 1.4-3.2 3.2-3.2s2.8 1.2 2.8 3.4v4.8"/><rect x="3" y="3" width="18" height="18" rx="4.5"/>`, 'Behance': `<path d="M3.5 7.5h5a2.2 2.2 0 0 1 0 4.5h-5zM3.5 12h5.5a2.4 2.4 0 0 1 0 4.8H3.5zM3.5 7.5v9.3M14.5 8h5.5M21 13.5h-6.8c0 2.4 1.5 3.6 3.2 3.6 1.2 0 2-.5 2.5-1.4M14.3 13.5c0-1.7 1.1-3 2.8-3s3.7 1.2 3.7 3"/>`, 'Instagram': `<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8v.1"/>`};
const socials = [['LinkedIn', 'https://www.linkedin.com/in/irk215/'], ['Behance', 'https://www.behance.net/rk215'], ['Instagram', 'https://www.instagram.com/irk215']];
$('.socials', menu).innerHTML = socials.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${t}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[t]}</svg><span>${t}</span></a>`).join('');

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

// iOS Safari fallback: swallow the second tap of a quick double tap so it can't zoom
let lastTap = 0;
document.addEventListener('touchend', e => {
  const now = Date.now();
  if (now - lastTap < 320 && e.touches.length === 0 && !e.target.closest('input,textarea,select')) e.preventDefault();
  lastTap = now;
}, {passive: false});
