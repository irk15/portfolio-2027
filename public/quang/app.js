(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 1024;
  if (fine) document.documentElement.classList.add('fine');

  /* ---------- work list ---------- */
  const W = window.WORK || [];
  const list = $('#workList');
  const groups = ['All', ...new Set(W.map(p => p.group))];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  list.innerHTML = W.map((p, i) => {
    const tag = p.href ? 'a' : 'div';
    const attrs = p.href ? ` href="${esc(p.href)}" target="_blank" rel="noopener"` : '';
    return `<li data-g="${esc(p.group)}"><${tag} class="row ${p.href ? '' : 'nolink'}" data-hover data-img="${esc(p.img)}"${attrs}>
      <span class="no">${String(i + 1).padStart(2, '0')}</span>
      <img class="thumb" src="${esc(p.img)}" alt="" loading="lazy">
      <h3 class="rt">${esc(p.name)}</h3>
      <div class="meta"><span>${esc(p.group)} · ${esc(p.year)}</span><small>${esc(p.role)}</small></div>
      <span class="go" aria-hidden="true">↗</span></${tag}></li>`;
  }).join('');
  // work rows are <li><a.row>; list border handled by li
  $$('li', list).forEach(li => li.classList.add('wi'));

  const bar = $('.filters');
  bar.innerHTML = groups.map((g, i) => `<button role="tab" aria-selected="${i === 0}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', bar).forEach(x => x.setAttribute('aria-selected', x === b));
    const g = b.dataset.g;
    $$('li', list).forEach(li => li.hidden = !(g === 'All' || li.dataset.g === g));
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  const watch = () => $$('.rev:not(.in)').forEach((el, i) => { el.style.setProperty('--d', (i % 4) * .07 + 's'); io.observe(el); });
  // the work rows are created above, so tag them now
  $$('.wi .row').forEach(r => r.classList.add('rev'));
  watch();

  /* ---------- hover: blob + star on list rows, image peek on work rows ---------- */
  const cur = $('.cur'), peek = $('.peek'), peekImg = $('img', peek);
  let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my, cx = mx, cy = my, shown = false;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (fine) cur.style.opacity = 1; }, {passive: true});
  document.addEventListener('pointerover', e => {
    const row = e.target.closest('[data-hover]');
    $$('[data-hover].on').forEach(r => r !== row && r.classList.remove('on'));
    if (row) row.classList.add('on');
    const link = e.target.closest('a,button');
    cur.classList.toggle('big', !!link || !!row);
    if (fine && row && row.dataset.img) { if (peekImg.getAttribute('src') !== row.dataset.img) peekImg.src = row.dataset.img; shown = true; }
    else shown = false;
  });
  document.addEventListener('pointerleave', () => { shown = false; });
  function tick() {
    cx += (mx - cx) * .22; cy += (my - cy) * .22;
    px += (mx - px) * .12; py += (my - py) * .12;
    if (fine) {
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      peek.style.opacity = shown ? 1 : 0;
      const dx = (mx - px) * .06;
      peek.style.transform = `translate(${px + 40}px,${py - 120}px) rotate(${Math.max(-8, Math.min(8, dx))}deg)`;
    }
    requestAnimationFrame(tick);
  }
  if (fine) requestAnimationFrame(tick);

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(el => el.addEventListener('click', e => {
    const v = el.dataset.copy;
    if (el.tagName === 'A') return; // big link opens mail client
    navigator.clipboard && navigator.clipboard.writeText(v).then(() => {
      const s = $('small', el); if (s) { const o = s.textContent; s.textContent = 'copied ✓'; setTimeout(() => s.textContent = o, 1600); }
    }).catch(() => {});
  }));

  /* ---------- Toronto clock ---------- */
  const t = $('.clock .t');
  const f = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit', hour12: false});
  const clock = () => t.textContent = f.format(new Date());
  clock(); setInterval(clock, 15000);

  /* ---------- count-up facts ---------- */
  const countUp = el => {
    const n = +el.dataset.count, plus = 'plus' in el.dataset;
    if (calm) { el.textContent = n + (plus ? '+' : ''); return; }
    const t0 = performance.now();
    (function s(now) {
      const k = Math.min(1, (now - t0) / 1400), v = Math.round(n * (1 - Math.pow(1 - k, 3)));
      el.textContent = v + (plus && k === 1 ? '+' : '');
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  };

  /* ---------- loader: glitch counter, flips to italic at 100% ---------- */
  const loader = $('.loader'), num = $('.num', loader);
  document.body.classList.add('is-loading');
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  scrollTo(0, 0);
  let n = 0, gp = 0, sceneDone = false;
  window.__setProgress = r => { gp = Math.max(gp, r); };
  window.__sceneResolve = () => { sceneDone = true; };
  setTimeout(() => { sceneDone = true; }, 15000);
  const finish = () => {
    loader.classList.add('done');
    document.body.classList.remove('is-loading');
    $$('.hero .rev').forEach((el, i) => setTimeout(() => el.classList.add('in'), 450 + i * 110));
    $$('[data-count]').forEach(el => setTimeout(() => countUp(el), 900));
  };
  if (calm) { num.textContent = '100%'; setTimeout(finish, 300); }
  else {
    const step = () => {
      const ready = sceneDone && document.readyState === 'complete';
      const cap = ready ? 100 : Math.min(94, 8 + Math.round(gp * 86));
      n = Math.min(cap, n + (n < 60 ? 3 : n < 90 ? 2 : 1) + (Math.random() < .3 ? 2 : 0));
      num.textContent = n + '%';
      if (Math.random() < .35) { num.classList.add('glitch'); setTimeout(() => num.classList.remove('glitch'), 90); }
      if (n >= 100) { num.classList.add('full'); setTimeout(finish, 650); return; }
      setTimeout(step, 38);
    };
    step();
  }

  /* ---------- nav: jump into the 3D acts (viewport heights), else normal anchors ---------- */
  $$('.bar nav a').forEach(a => a.addEventListener('click', e => {
    const vh = a.dataset.vh;
    if (vh && !document.documentElement.classList.contains('no-gl')) {
      e.preventDefault(); scrollTo({top: +vh * innerHeight, behavior: 'smooth'});
    }
  }));
  const tickHover = () => {
    if (document.body.classList.contains('hovering')) cur.classList.add('big');
    requestAnimationFrame(tickHover);
  };
  if (fine) tickHover();
})();
