// Mobile-only hero (concept B): role word reel + active-dot tracking for the work deck.
const narrow = matchMedia('(max-width:1000px)');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (narrow.matches) {
  const reel = document.querySelector('.reel-in');
  if (reel && !calm) {
    const n = reel.children.length;
    let i = 0;
    setInterval(() => { i = (i + 1) % n; reel.style.translate = `0 ${-i}em`; }, 2200);
  }

  const deck = document.querySelector('.bdeck'), dots = document.querySelector('.bdots');
  if (deck && dots) {
    const cards = [...deck.children];
    dots.innerHTML = cards.map(() => '<i></i>').join('');
    const dotEls = [...dots.children];
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.intersectionRatio > .6) {
          const idx = cards.indexOf(e.target);
          dotEls.forEach((d, j) => d.classList.toggle('on', j === idx));
        }
      });
    }, {root: deck, threshold: [.6]});
    cards.forEach(c => io.observe(c));
    dotEls[0]?.classList.add('on');
  }
}
