// Desktop: once the hero has scrolled by, the rest of the site locks into a single
// screen and wheel/keys swap full sections in and out (crossfade + glide) instead of
// scrolling past them. The hero keeps its normal continuous-scroll intro untouched;
// this only takes over from #stage (About) onward, and the dock never moves.
const wide = matchMedia('(min-width:1001px)');
const stage = document.getElementById('stage');
const pages = stage ? [...stage.querySelectorAll(':scope > section')] : [];
const ids = pages.map(el => el.id);
const dotsNav = document.querySelector('.pg-dots');
const dots = dotsNav ? [...dotsNav.children] : [];

if (stage && pages.length) {
  let cur = 0, locked = false, busy = false;
  const DUR = 780; // ms, a touch past the CSS transition so it never re-triggers mid-glide

  const blocked = () => !wide.matches || document.querySelector('dialog[open]') ||
    document.activeElement?.matches('input,textarea,select,[contenteditable]');

  function paint() {
    pages.forEach((el, i) => {
      el.classList.remove('pg-above', 'pg-cur', 'pg-below');
      el.classList.add(i < cur ? 'pg-above' : i > cur ? 'pg-below' : 'pg-cur');
      el.inert = i !== cur;
    });
    dots.forEach((d, i) => d.classList.toggle('at', i === cur));
    document.body.dataset.pgPage = pages[cur].id; // app.js reads this for nav highlighting while locked
  }

  function enter(i) {
    cur = Math.max(0, Math.min(pages.length - 1, i));
    if (!locked) {
      locked = true;
      // setting overflow:hidden resets scrollY to 0 regardless of where it was (that's
      // just how a non-scrollable box works), so there's no point fighting that - instead
      // the hero and header are hidden outright while locked (app.js + CSS below), and the
      // page being "frozen" at scrollY 0 never shows, since #stage's pages fully cover it
      stage.classList.add('live');
      document.documentElement.style.overflow = 'hidden';
      document.body.classList.add('pg-live');
      dotsNav?.classList.add('show');
    }
    paint();
  }
  function exit() {
    locked = false;
    stage.classList.remove('live');
    document.documentElement.style.overflow = '';
    document.body.classList.remove('pg-live');
    dotsNav?.classList.remove('show');
  }
  function go(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    if (i === cur || busy) return;
    busy = true;
    enter(i);
    setTimeout(() => busy = false, DUR);
  }

  // scrolling down out of the hero: the moment the stage's top reaches the viewport
  // top (about to appear, in normal flow) is the moment it locks in and takes over.
  // the gesture that carries it over that line often has a tick or two left in it,
  // so briefly hold "busy" to settle on this first page rather than also advancing.
  addEventListener('scroll', () => {
    if (!wide.matches || locked) return;
    if (stage.getBoundingClientRect().top <= 0) {
      enter(cur);
      busy = true;
      setTimeout(() => busy = false, DUR);
    }
  }, {passive: true});

  // wheel: advance a page, unless the current one can still scroll further in that
  // direction itself, or something inside it (the journey timeline) is already
  // handling this wheel tick on its own
  addEventListener('wheel', e => {
    if (!locked || blocked()) return;
    const d = e.deltaY;
    if (!d) return;
    const el = pages[cur];
    if (el.scrollHeight > el.clientHeight + 2) {
      const atTop = el.scrollTop <= 1, atBottom = el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
      if ((d < 0 && !atTop) || (d > 0 && !atBottom)) return;
    }
    if (e.defaultPrevented) return;
    if (d < 0 && cur === 0) { exit(); return; } // let this same tick carry on up into the hero
    e.preventDefault();
    if (!busy) go(cur + (d > 0 ? 1 : -1));
  }, {passive: false});

  addEventListener('keydown', e => {
    if (!locked || blocked()) return;
    const down = e.key === 'ArrowDown' || e.key === 'PageDown';
    const up = e.key === 'ArrowUp' || e.key === 'PageUp';
    if (!down && !up) return;
    const el = pages[cur], tall = el.scrollHeight > el.clientHeight + 2;
    if (down && tall && el.scrollTop < el.scrollHeight - el.clientHeight - 1) return;
    if (up && tall && el.scrollTop > 1) return;
    if (up && cur === 0) { exit(); return; }
    e.preventDefault();
    if (!busy) go(cur + (down ? 1 : -1));
  });

  // nav links anywhere on the page (header, dock, footer, skip link) jump straight in
  document.addEventListener('click', e => {
    if (!wide.matches) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href').slice(1);
    if (hash === 'hello') { if (locked) { e.preventDefault(); exit(); scrollTo({top: 0, behavior: 'smooth'}); } return; }
    const i = ids.indexOf(hash);
    if (i === -1) return;
    e.preventDefault();
    enter(i);
  });

  wide.addEventListener('change', e => { if (!e.matches && locked) exit(); });

  // the case-study dialog also toggles documentElement's overflow (nova.js); if we're
  // still locked when it closes, put the lock back
  document.querySelector('dialog.case')?.addEventListener('close', () => {
    if (locked) document.documentElement.style.overflow = 'hidden';
  });

  // lets other scripts (the command palette's "jump to section") ask for a page by id
  // instead of a plain scrollIntoView, which doesn't mean much once a page is fixed in place
  window.__pagerGo = id => {
    if (id === 'projects') { enter(ids.indexOf('work')); document.getElementById('projects').scrollIntoView(); return true; }
    const i = ids.indexOf(id);
    if (i === -1) return false;
    enter(i);
    return true;
  };

  // a direct link straight to a page (e.g. #contact) locks in immediately on load
  if (wide.matches) {
    const i = ids.indexOf(location.hash.slice(1));
    if (i !== -1) requestAnimationFrame(() => enter(i));
  }
}
