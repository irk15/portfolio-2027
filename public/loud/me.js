// Rohit in the side panel. One cut-out photo, bent by a soft "depth map" in a shader so the head
// leans toward the cursor. When head-turn video frames exist, they replace draw().
const lines = {
  start: "hey, I'm Rohit", about: 'hi! scroll on', skills: 'design + code = me', work: 'have a look',
  words: 'kind words', contact: "let's talk"
};
const pokes = ['ship it!', 'one more tweak...', 'is it centred?', 'coffee first'];
const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const fs = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform float crop,time,colour,light;
float blob(vec2 u,vec2 c,vec2 r){vec2 d=(u-c)/r;return exp(-dot(d,d)*dot(d,d)*.7-dot(d,d)*.35);}
void main(){
  vec2 u=vec2(v.x,v.y*crop);
  float head=blob(u,vec2(.504,.235),vec2(.23,.21)), nose=blob(u,vec2(.504,.27),vec2(.11,.12)), body=smoothstep(.34,.8,u.y);
  float depth=head*.75+nose*.55+(1.-head)*body*.12;
  u-=m*vec2(.048,.028)*depth;
  u.y+=sin(time*1.5)*.0022*smoothstep(.75,.35,u.y);            // breathing
  float tilt=-m.x*.04*head; vec2 q=u-vec2(.504,.42); u=vec2(q.x-q.y*tilt,q.y+q.x*tilt)+vec2(.504,.42);
  vec4 c=texture2D(t,u);
  float grey=dot(c.rgb,vec3(.299,.587,.114));
  vec3 col=mix(vec3(grey)*1.04,c.rgb,colour);
  float side=m.x>0.?1.:-1.;                                    // rim light from the cursor's side
  float edge=c.a*(1.-texture2D(t,u+vec2(.012*side,-.006)).a);
  col+=mix(vec3(1.,.36,.18),vec3(.55),light)*edge*(.25+.75*abs(m.x));
  float lens=blob(u,vec2(.41,.238),vec2(.062,.026))+blob(u,vec2(.602,.238),vec2(.062,.026));
  float sweep=exp(-pow((u.x+u.y*.7-.67-m.x*.2)*22.,2.));       // glint across the glasses
  col+=lens*sweep*.45;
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
    goal[0] = Math.max(-1, Math.min(1, dx / (dx < 0 ? innerWidth * .6 : 160)));
    goal[1] = Math.max(-1, Math.min(1, dy / (innerHeight * .5)));
    near = Math.abs(dx) < r.width / 2 && e.clientY > r.top && e.clientY < r.bottom ? 1 : 0;
  }, {passive: true});

  const img = new Image();
  img.src = 'img/me.webp?v=12';
  img.onload = () => {
    if (!gl) { cv.replaceWith(img); return; }
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const U = n => gl.getUniformLocation(prog, n);
    const um = U('m'), uc = U('crop'), ut = U('time'), uk = U('colour'), ul = U('light');
    const CROP = .74; // how much of the photo shows: head down to mid-chest
    (function draw(t = 0) {
      requestAnimationFrame(draw);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h || document.hidden) return;
      const d = Math.min(2, devicePixelRatio);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
      for (let i = 0; i < 2; i++) now[i] += ((still ? 0 : goal[i]) - now[i]) * .09;
      colour += (near - colour) * .08;
      gl.uniform2f(um, now[0], now[1]); gl.uniform1f(uc, CROP); gl.uniform1f(ut, still ? 0 : t / 1000);
      gl.uniform1f(uk, colour); gl.uniform1f(ul, document.documentElement.dataset.theme === 'light' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })();
    host.classList.add('ready');
  };
  return {
    section(name) {
      if (name === section) return;
      section = name;
      if (!busy) speak(lines[name] || lines.start);
    }
  };
}
