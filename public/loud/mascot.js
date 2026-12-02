// "Pixel": the side panel's resident designer-coder. Original inline SVG, animated with CSS and a few lines of JS.
const svg = `
<svg viewBox="0 0 260 210" aria-hidden="true">
  <ellipse class="glow" cx="130" cy="192" rx="108" ry="13"/>
  <g class="float f1">
    <rect x="4" y="22" width="70" height="50" rx="6" style="fill:var(--m-card);stroke:var(--m-line);"/>
    <circle cx="13" cy="31" r="2.5" style="fill:var(--m-warm);"/><circle cx="21" cy="31" r="2.5" style="fill:var(--m-body);"/><circle cx="29" cy="31" r="2.5" style="fill:var(--m-accent);"/>
    <g stroke-width="4" stroke-linecap="round" fill="none">
      <path class="code c1" d="M13 43h28" style="stroke:var(--m-accent);"/><path class="code c2" d="M21 52h40" style="stroke:var(--m-body);"/><path class="code c3" d="M21 61h24" style="stroke:var(--m-shell);"/>
    </g>
  </g>
  <g class="float f2" fill="none">
    <path class="bezier" d="M186 66C196 14 226 82 250 28" stroke-width="2.5" stroke-linecap="round" style="stroke:var(--m-accent);"/>
    <path d="M186 66L196 14M250 28L226 82" stroke-dasharray="3 3" style="stroke:var(--m-line);"/>
    <g stroke-width="1.5" style="fill:var(--m-dark);stroke:var(--m-shell);"><rect x="182" y="62" width="8" height="8"/><rect x="246" y="24" width="8" height="8"/><circle cx="196" cy="14" r="3.5"/><circle cx="226" cy="82" r="3.5"/></g>
  </g>
  <g class="buddy">
    <path d="M82 176c0-38 18-54 48-54s48 16 48 54z" style="fill:var(--m-body);"/>
    <path d="M118 126l12 14 12-14" fill="none" stroke-width="3" stroke-linejoin="round" style="stroke:var(--m-dark);"/>
    <g class="head">
      <path d="M84 82a46 46 0 0 1 92 0" fill="none" stroke-width="7" style="stroke:var(--m-warm);"/>
      <rect x="88" y="48" width="84" height="70" rx="22" style="fill:var(--m-shell);"/>
      <rect x="97" y="60" width="66" height="46" rx="14" style="fill:var(--m-dark);"/>
      <g class="eyes" style="fill:var(--m-accent);"><rect class="eye" x="111" y="72" width="9" height="15" rx="4.5"/><rect class="eye" x="140" y="72" width="9" height="15" rx="4.5"/></g>
      <path class="mouth" d="M121 94q9 7 18 0" fill="none" stroke-width="3" stroke-linecap="round" style="stroke:var(--m-accent);"/>
      <rect x="77" y="72" width="15" height="30" rx="7" style="fill:var(--m-warm);"/><rect x="168" y="72" width="15" height="30" rx="7" style="fill:var(--m-warm);"/>
      <path class="shine" d="M104 66q6-4 20-4"/><circle class="cheek" cx="107" cy="94" r="4"/><circle class="cheek" cx="153" cy="94" r="4"/>
      <g class="beret"><path d="M96 51c-4-22 28-32 52-24 17 6 20 19 8 22-18-6-40-4-60 2z" style="fill:var(--m-accent);"/><path d="M130 24l3-10" stroke-width="5" stroke-linecap="round" style="stroke:var(--m-accent);"/></g>
    </g>
    <path class="arm left" d="M92 148q-12 22 14 28" fill="none" stroke-width="14" stroke-linecap="round" style="stroke:var(--m-body);"/>
    <g class="arm right"><path d="M168 148q12 22-14 28" fill="none" stroke-width="14" stroke-linecap="round" style="stroke:var(--m-body);"/>
      <path d="M163 170l22-34" stroke-width="6" stroke-linecap="round" style="stroke:var(--m-warm);"/><path d="M185 136l4-6" stroke-width="3" stroke-linecap="round" style="stroke:var(--m-shell);"/></g>
  </g>
  <path d="M92 150h76l7 40H85z" style="fill:var(--m-lap);stroke:var(--m-line);"/>
  <text class="logo" x="130" y="176" text-anchor="middle" font-family="ui-monospace,monospace" font-size="15" font-weight="700" style="fill:var(--m-accent);">&lt;/&gt;</text>
  <path d="M66 190h128" stroke-width="5" stroke-linecap="round" style="stroke:var(--m-shell);"/>
  <g class="mug"><path d="M30 168h24v18a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4z" style="fill:var(--m-warm);"/><path d="M54 172c10 0 10 12 0 12" fill="none" stroke-width="4" style="stroke:var(--m-warm);"/>
    <path class="steam" d="M37 160q-5-6 0-12t0-12M47 160q-5-6 0-12" fill="none" stroke-width="2.5" stroke-linecap="round" style="stroke:var(--m-line);"/></g>
  <g class="sparks" font-family="ui-monospace,monospace" font-size="16" font-weight="700" style="fill:var(--m-accent);">
    <text x="78" y="60">{ }</text><text x="174" y="108">*</text><text x="60" y="112">+</text><text x="190" y="140">;</text>
  </g>
</svg>`;

const lines = {
  start: "hey! I'm Pixel", about: 'hi! scroll on', skills: 'design + code = me', work: 'pixels, pushed.',
  words: 'aww, nice words', contact: 'say hello!'
};
const pokes = ['hehe, that tickles', 'ship it!', 'one more tweak...', 'is it centred?', 'coffee first'];

export function createMascot(host) {
  host.innerHTML = `<p class="say"></p>${svg}`;
  const say = host.querySelector('.say'), art = host.querySelector('svg'), eyes = host.querySelector('.eyes');
  let section = '', poke = 0, busy, typing, hop;
  const speak = text => { say.textContent = text; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); };
  host.addEventListener('click', () => {
    speak(pokes[poke++ % pokes.length]);
    host.classList.remove('hop'); void host.offsetWidth; host.classList.add('hop');
    clearTimeout(hop); hop = setTimeout(() => host.classList.remove('hop'), 900);
    clearTimeout(busy); busy = setTimeout(() => { busy = null; speak(lines[section]); }, 2200);
  });
  addEventListener('pointermove', e => {
    const r = art.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .4);
    const d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 200);
    eyes.style.transform = `translate(${dx / d * 7 * reach}px,${dy / d * 5 * reach}px)`;
  });
  // types faster while the page is moving
  addEventListener('scroll', () => {
    host.classList.add('typing'); clearTimeout(typing);
    typing = setTimeout(() => host.classList.remove('typing'), 220);
  }, {passive: true});
  return {
    section(name) {
      if (name === section) return;
      section = name;
      if (!busy) speak(lines[name] || lines.start);
    }
  };
}
