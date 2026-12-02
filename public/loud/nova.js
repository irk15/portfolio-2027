// Colour, living background, category explorer, case studies, quick menu.
import {projects} from './projects.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const root = document.documentElement;
const colors = {'Branding': '#ff7aa8', 'Web': '#5fd6ff', 'UX': '#7ef0b0', 'Advertising': '#ffa45c', 'Motion': '#cf93ff', '3D & Code': '#8aa2ff'};

/* gradient lettering: colour each split character along one violet to orange ramp */
const stops = [[124, 92, 255], [240, 72, 143], [255, 138, 61]];
const mix = t => { const i = t < .5 ? 0 : 1, k = (t - i * .5) * 2; return `rgb(${stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * k))})`; };
$$('em[data-split],.huge[data-split]').forEach(el => { const c = $$('.c', el); c.forEach((x, i) => x.style.color = mix(i / Math.max(1, c.length - 1))); });

/* hero letters lift toward the cursor */
if (fine && !calm) {
  const letters = $$('.hero h1 .c');
  $('.hero').addEventListener('pointermove', e => letters.forEach(l => {
    const r = l.getBoundingClientRect();
    const k = Math.max(0, 1 - Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / 260);
    l.style.translate = `0 ${-k * k * 30}px`;
  }));
  $('.hero').addEventListener('pointerleave', () => letters.forEach(l => l.style.translate = ''));
}

/* category explorer */
const grid = $('.grid'), filters = $('.filters');
grid.innerHTML = projects.map(p => `<button type="button" class="tile" data-slug="${p.slug}" data-cat="${p.cat}" style="--c:${colors[p.cat]}">
  <span class="shot"><img src="${p.cover}" alt="" loading="lazy"></span>
  <span class="info"><span><small>${p.cat} / ${p.year}</small><b>${p.name}</b></span><span class="go" aria-hidden="true">&#8599;</span></span></button>`).join('');
const tiles = $$('.tile', grid);
const cats = ['All', ...Object.keys(colors)];
filters.innerHTML = cats.map(c => `<button type="button" data-cat="${c}" aria-pressed="false" style="--c:${colors[c] || '#f4f2ff'}"><i></i>${c}<sup>${c === 'All' ? projects.length : projects.filter(p => p.cat === c).length}</sup></button>`).join('');
let current = 'All';
function show(cat, animate = true) {
  current = cat;
  const before = new Map(tiles.filter(t => !t.hidden).map(t => [t, t.getBoundingClientRect()]));
  $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  tiles.forEach(t => t.hidden = cat !== 'All' && t.dataset.cat !== cat);
  const live = tiles.filter(t => !t.hidden);
  // rows of two wide cards alternate with rows of three; a lone leftover goes wide
  live.forEach((t, i) => t.classList.toggle('wide', i % 5 < 2 || (i === live.length - 1 && i % 5 === 2)));
  $('#result').textContent = `${live.length} projects in ${cat}`;
  if (!animate || calm) return;
  live.forEach((t, i) => {
    const a = before.get(t), b = t.getBoundingClientRect();
    t.animate(a ? [{transform: `translate(${a.left - b.left}px,${a.top - b.top}px)`}, {transform: 'none'}] : [{opacity: 0, transform: 'translateY(40px) scale(.94)'}, {opacity: 1, transform: 'none'}],
      {duration: 600, delay: a ? 0 : i * 45, easing: 'cubic-bezier(.2,.8,.15,1)', fill: 'backwards'});
  });
}
filters.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.cat); });
show('All', false);

if (fine && !calm) tiles.forEach(t => {
  t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    t.style.setProperty('--mx', x + 'px'); t.style.setProperty('--my', y + 'px');
    t.style.transform = `perspective(1000px) rotateY(${(x / r.width - .5) * 6}deg) rotateX(${(.5 - y / r.height) * 6}deg)`;
  });
  t.addEventListener('pointerleave', () => t.style.transform = '');
});

/* case study */
const box = $('.case');
let index = 0, opener = null;
function fill(i) {
  index = (i + projects.length) % projects.length;
  const p = projects[index];
  box.style.setProperty('--c', colors[p.cat]);
  box.innerHTML = `<div class="tools"><button type="button" data-step="-1" aria-label="Previous project">&larr;</button><button type="button" data-step="1" aria-label="Next project">&rarr;</button><button type="button" data-close aria-label="Close">&#10005;</button></div>
    <img class="cover" src="${p.cover}" alt="${p.name}">
    <div class="body"><span class="chip">${p.cat}</span><h2>${p.name}</h2><p class="lead">${p.summary}</p>
    <dl><div><dt>Year</dt><dd>${p.year}</dd></div><div><dt>Role</dt><dd>${p.role}</dd></div><div><dt>Tools</dt><dd>${p.tools.join(', ')}</dd></div></dl>
    <div class="story"><div><h3>Problem</h3><p>${p.problem}</p></div><div><h3>Process</h3><p>${p.process}</p></div><div><h3>Outcome</h3><p>${p.outcome}</p></div></div>
    ${p.gallery.map(g => `<figure><img src="${g.src}" alt="${g.alt}" loading="lazy"><figcaption>${g.caption}</figcaption></figure>`).join('')}
    <div class="links">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} &#8599;</a>`).join('')}</div></div>`;
  box.scrollTop = 0;
  history.replaceState(null, '', '#case/' + p.slug);
}
function open(slug, from) {
  const i = projects.findIndex(p => p.slug === slug);
  if (i < 0) return;
  opener = from || null;
  const img = from?.querySelector('img');
  const go = () => { if (img) img.style.viewTransitionName = ''; fill(i); if (!box.open) box.showModal(); root.style.overflow = 'hidden'; };
  if (!img || !document.startViewTransition || calm) return go();
  img.style.viewTransitionName = 'case-cover'; // the thumbnail grows into the case header
  document.startViewTransition(go);
}
box.addEventListener('close', () => { root.style.overflow = ''; history.replaceState(null, '', location.pathname + location.search); opener?.focus({preventScroll: true}); });
box.addEventListener('click', e => {
  if (e.target === box || e.target.closest('[data-close]')) return box.close();
  const s = e.target.closest('[data-step]');
  if (s) fill(index + +s.dataset.step);
});
box.addEventListener('keydown', e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) fill(index + d); });
grid.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) open(t.dataset.slug, t); });
if (location.hash.startsWith('#case/')) open(location.hash.slice(6));

/* quick menu: Ctrl or Cmd + K */
const pal = $('.palette'), input = $('input', pal), list = $('ul', pal);
const jump = id => () => document.getElementById(id).scrollIntoView();
const actions = [
  ...[['Hello', 'about'], ['Skills', 'skills'], ['Work', 'work'], ['Project index', 'projects'], ['Words', 'words'], ['Contact', 'contact']].map(([t, id]) => [t, 'Section', jump(id)]),
  ['Switch theme', 'Action', () => $('.theme').click()],
  ['Copy email', 'Action', () => $('.dock .copy').click()],
  ['Open résumé', 'Action', () => window.open('../Rohit_Kumar_Resume.pdf', '_blank', 'noopener')],
  ...projects.map(p => [p.name, p.cat, () => open(p.slug)])
];
let hits = [], pick = 0;
function draw() {
  const q = input.value.trim().toLowerCase();
  hits = actions.filter(a => (a[0] + ' ' + a[1]).toLowerCase().includes(q));
  pick = Math.max(0, Math.min(pick, hits.length - 1));
  list.innerHTML = hits.map((a, i) => `<li><button type="button" data-i="${i}" aria-selected="${i === pick}">${a[0]}<span>${a[1]}</span></button></li>`).join('');
  list.querySelector('[aria-selected=true]')?.scrollIntoView({block: 'nearest'});
}
const run = i => { const a = hits[i]; if (!a) return; pal.close(); a[2](); };
const openPal = () => { if (box.open || pal.open) return; input.value = ''; pick = 0; draw(); pal.showModal(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); } });
$('.cmd').addEventListener('click', openPal);
input.addEventListener('input', () => { pick = 0; draw(); });
input.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick = (pick + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % (hits.length || 1); draw(); }
  if (e.key === 'Enter') { e.preventDefault(); run(pick); }
});
list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) run(+b.dataset.i); });
pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });

/* aurora: a slow colour field that drifts toward the cursor */
const canvas = $('#aurora'), gl = canvas.getContext('webgl', {antialias: false, powerPreference: 'low-power'});
if (gl) {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r,m;uniform float t,s,light;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float blob(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)*k);}
    void main(){
      vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=vec2(uv.x*a,uv.y);
      p+=.22*vec2(n(p*1.7+t*.05)-.5,n(p*1.7-t*.04+7.)-.5);
      float v=blob(p,vec2(a*(.18+.12*sin(t*.11+s*3.)),.85+.1*cos(t*.13)),4.);
      float q=blob(p,vec2(a*(.82+.1*cos(t*.09)),.2+.3*sin(t*.07+s*5.)),4.5);
      float o=blob(p,vec2(a*(.55+.3*sin(t*.06+s*4.)),-.05),5.);
      float c=blob(p,vec2(m.x*a,m.y),11.);
      vec3 base=mix(vec3(.039,.035,.078),vec3(.969,.965,.988),light);
      float k=mix(.34,.30,light);
      vec3 col=base;
      col=mix(col,vec3(.49,.36,1.),v*k);col=mix(col,vec3(.94,.28,.56),q*k*.8);col=mix(col,vec3(1.,.54,.24),o*k*.6);col=mix(col,vec3(.25,.78,1.),c*k*.65);
      col+=(h(gl_FragCoord.xy)-.5)/255.;
      gl_FragColor=vec4(col,1.);}`));
  gl.linkProgram(prog);
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(prog, n), R = u('r'), M = u('m'), T = u('t'), S = u('s'), L = u('light');
    const size = () => { canvas.width = Math.ceil(innerWidth / 4); canvas.height = Math.ceil(innerHeight / 4); gl.viewport(0, 0, canvas.width, canvas.height); };
    addEventListener('resize', size); size();
    const aim = [.5, .6], pos = [.5, .6];
    addEventListener('pointermove', e => { aim[0] = e.clientX / innerWidth; aim[1] = 1 - e.clientY / innerHeight; });
    let last = 0;
    requestAnimationFrame(function paint(now) {
      requestAnimationFrame(paint);
      if (now - last < 33) return; // 30fps is plenty for a soft background
      last = now;
      pos[0] += (aim[0] - pos[0]) * .08; pos[1] += (aim[1] - pos[1]) * .08;
      gl.uniform2f(R, canvas.width, canvas.height); gl.uniform2f(M, pos[0], pos[1]);
      gl.uniform1f(T, calm ? 0 : now / 1000); gl.uniform1f(S, scrollY / Math.max(1, root.scrollHeight));
      gl.uniform1f(L, root.dataset.theme === 'light' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }
}
