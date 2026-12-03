// Rohit in the side panel: real head-turn video, cut into transparent frames. The cursor picks the
// frame, so nothing is ever warped. img/turn/ (00 = facing front) was filmed turning screen-right and
// is mirrored here until a true left-turn clip replaces it.
const lines = {
  start: "hey, I'm Rohit", about: 'hi! scroll on', skills: 'design + code = me', work: 'have a look',
  words: 'kind words', contact: "let's talk"
};
const pokes = ['ship it!', 'one more tweak...', 'is it centred?', 'coffee first'];
const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const fs = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform float colour,light;
void main(){
  vec2 u=vec2(1.-v.x,v.y);   // mirrored: he sits at the far right, so he looks left
  vec4 c=texture2D(t,u);
  float grey=dot(c.rgb,vec3(.299,.587,.114));
  vec3 col=mix(vec3(grey)*1.04,c.rgb,colour);
  float side=m.x>0.?-1.:1.;                                    // rim light from the cursor's side
  float edge=c.a*(1.-texture2D(t,u+vec2(.012*side,-.006)).a);
  col+=mix(vec3(1.,.36,.18),vec3(.55),light)*edge*(.25+.75*abs(m.x));
  float fade=smoothstep(1.,.78,v.y);
  gl_FragColor=vec4(col*c.a*fade,c.a*fade);
}`;

export function createMe(host) {
  host.innerHTML = '<p class="say hand"></p><span class="stage"><canvas></canvas></span>';
  const say = host.querySelector('.say'), cv = host.querySelector('canvas');
  const gl = cv.getContext('webgl', {premultipliedAlpha: true});
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let section = '', poke = 0, busy;
  const speak = text => { say.textContent = text; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); };
  host.addEventListener('click', () => {
    speak(pokes[poke++ % pokes.length]);
    clearTimeout(busy); busy = setTimeout(() => { busy = null; speak(lines[section] || lines.start); }, 2200);
  });
  const goal = [0, 0], now = [0, 0];
  let colour = 0, near = 0;
  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .33);
    goal[0] = Math.max(-1, Math.min(1, dx / (dx < 0 ? innerWidth * .6 : 160)));   // rim light side
    // head: facing front when the cursor is beside him, turning further the farther left it goes
    goal[1] = Math.max(0, Math.min(1, (-dx - r.width * .35) / (innerWidth * .65)));
    near = Math.abs(dx) < r.width / 2 && e.clientY > r.top && e.clientY < r.bottom ? 1 : 0;
  }, {passive: true});

  const frames = Array.from({length: 35}, (_, i) => { const f = new Image(); f.src = `img/turn/${String(i).padStart(2, '0')}.webp?v=16`; return f; });
  const img = frames[0];
  Promise.all(frames.map(f => f.decode())).then(() => {
    if (!gl) { cv.replaceWith(img); return; }
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.replaceWith(img); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const show = i => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frames[i]);
    let shown = 0, turn = 0;
    show(0);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const U = n => gl.getUniformLocation(prog, n);
    const um = U('m'), uk = U('colour'), ul = U('light');
    (function draw() {
      requestAnimationFrame(draw);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h || document.hidden) return;
      const d = Math.min(2, devicePixelRatio);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
      now[0] += ((still ? 0 : goal[0]) - now[0]) * .09;
      turn += ((still ? 0 : goal[1]) - turn) * .1;
      const f = Math.round(turn * (frames.length - 1));
      if (f !== shown) show(shown = f);
      colour += (near - colour) * .08;
      gl.uniform2f(um, now[0], 0);
      gl.uniform1f(uk, colour); gl.uniform1f(ul, document.documentElement.dataset.theme === 'light' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })();
    host.classList.add('ready');
  }).catch(() => cv.replaceWith(img));
  return {
    section(name) {
      if (name === section) return;
      section = name;
      if (!busy) speak(lines[name] || lines.start);
    }
  };
}
