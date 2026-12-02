// Background smoke: a small GPU fluid simulation that the pointer stirs and tints.
const canvas = document.getElementById('aurora');
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:1000px),(pointer:coarse)').matches;

function start() {
  const opts = {alpha: false, depth: false, stencil: false, antialias: false, powerPreference: 'high-performance'};
  const gl2 = canvas.getContext('webgl2', opts);
  const gl = gl2 || canvas.getContext('webgl', opts);
  if (!gl) return;
  let type, internal, linear;
  if (gl2) {
    if (!gl.getExtension('EXT_color_buffer_float')) return;
    type = gl.HALF_FLOAT; internal = gl.RGBA16F; linear = true;
  } else {
    const half = gl.getExtension('OES_texture_half_float');
    if (!half) return;
    type = half.HALF_FLOAT_OES; internal = gl.RGBA; linear = !!gl.getExtension('OES_texture_half_float_linear');
  }
  const filter = linear ? gl.LINEAR : gl.NEAREST;

  const vs = `attribute vec2 p;uniform vec2 px;varying vec2 uv,l,r,t,b;
    void main(){uv=p*.5+.5;l=uv-vec2(px.x,0.);r=uv+vec2(px.x,0.);t=uv+vec2(0.,px.y);b=uv-vec2(0.,px.y);gl_Position=vec4(p,0.,1.);}`;
  const head = 'precision highp float;precision highp sampler2D;varying vec2 uv,l,r,t,b;';
  const shader = (kind, src) => {
    const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vert = shader(gl.VERTEX_SHADER, vs);
  function program(body) {
    const p = gl.createProgram();
    gl.attachShader(p, vert); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, head + body));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return {p, u};
  }

  const advect = program(`uniform sampler2D vel,src;uniform vec2 vpx;uniform float dt,fade;
    void main(){vec2 from=uv-dt*texture2D(vel,uv).xy*vpx;gl_FragColor=texture2D(src,from)/(1.+fade*dt);}`);
  const splat = program(`uniform sampler2D src;uniform vec2 at;uniform vec3 val;uniform float rad,aspect;
    void main(){vec2 d=uv-at;d.x*=aspect;gl_FragColor=vec4(texture2D(src,uv).xyz+val*exp(-dot(d,d)/rad),1.);}`);
  const curl = program(`uniform sampler2D vel;
    void main(){float c=texture2D(vel,r).y-texture2D(vel,l).y-texture2D(vel,t).x+texture2D(vel,b).x;gl_FragColor=vec4(.5*c,0.,0.,1.);}`);
  const swirl = program(`uniform sampler2D vel,crl;uniform float dt,k;
    void main(){vec2 f=.5*vec2(abs(texture2D(crl,t).x)-abs(texture2D(crl,b).x),abs(texture2D(crl,r).x)-abs(texture2D(crl,l).x));
      f/=length(f)+.0001;f*=k*texture2D(crl,uv).x;f.y*=-1.;
      gl_FragColor=vec4(clamp(texture2D(vel,uv).xy+f*dt,-1000.,1000.),0.,1.);}`);
  const diverge = program(`uniform sampler2D vel;
    void main(){float d=texture2D(vel,r).x-texture2D(vel,l).x+texture2D(vel,t).y-texture2D(vel,b).y;gl_FragColor=vec4(.5*d,0.,0.,1.);}`);
  const pressure = program(`uniform sampler2D prs,div;
    void main(){float s=texture2D(prs,l).x+texture2D(prs,r).x+texture2D(prs,t).x+texture2D(prs,b).x;gl_FragColor=vec4((s-texture2D(div,uv).x)*.25,0.,0.,1.);}`);
  const project = program(`uniform sampler2D prs,vel;
    void main(){vec2 g=vec2(texture2D(prs,r).x-texture2D(prs,l).x,texture2D(prs,t).x-texture2D(prs,b).x);gl_FragColor=vec4(texture2D(vel,uv).xy-.5*g,0.,1.);}`);
  const scale = program('uniform sampler2D src;uniform float k;void main(){gl_FragColor=k*texture2D(src,uv);}');
  const show = program(`uniform sampler2D dye;uniform float light,time,aspect;
    float dens(vec2 p){vec3 c=texture2D(dye,p).rgb;return max(c.r,max(c.g,c.b));}
    float thick(vec2 p){vec2 k=vec2(.0035,.0035*aspect);
      return .2*dens(p)+.125*(dens(p+vec2(k.x,0.))+dens(p-vec2(k.x,0.))+dens(p+vec2(0.,k.y))+dens(p-vec2(0.,k.y)))
        +.075*(dens(p+k)+dens(p-k)+dens(p+vec2(k.x,-k.y))+dens(p+vec2(-k.x,k.y)));}
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){
      vec2 wisp=vec2(n(uv*9.+time*.07),n(uv*9.-time*.06+5.))-.5;
      vec3 c=texture2D(dye,uv+wisp*.011).rgb;
      c*=.85+.3*n(uv*vec2(23.,17.)+wisp*3.);
      float m=max(c.r,max(c.g,c.b));
      float a=1.-exp(-1.7*m);
      vec3 hue=c/max(m,.0001);
      // volume: brighten the edge of each plume that faces up
      float dz=length(texture2D(dye,t).rgb)-length(texture2D(dye,b).rgb);
      float lit=clamp(1.-dz*2.5,.75,1.3);
      float glow=1.-length((uv-vec2(.12,.92))*vec2(1.,1.2));
      float glow2=1.-length((uv-vec2(.92,.08))*vec2(1.,1.1));
      vec3 night=vec3(.039,.035,.078);
      night=mix(night,vec3(.42,.3,.95),max(glow,0.)*.16);
      night=mix(night,vec3(.95,.3,.5),max(glow2,0.)*.12);
      vec3 dark=night+hue*a*.62*lit+pow(a,4.)*.05;
      // white theme: colour is dropped; the density is shaded as a soft pearl volume
      vec2 o=vec2(.006,.006*aspect);
      float dx=thick(uv+vec2(o.x,0.))-thick(uv-vec2(o.x,0.));
      float dy=thick(uv+vec2(0.,o.y))-thick(uv-vec2(0.,o.y));
      float sun=clamp(dot(normalize(vec3(-dx*1.3,-dy*1.3,1.)),normalize(vec3(-.55,.7,.55))),0.,1.);
      float body=1.-exp(-2.1*mix(m,thick(uv),.4));
      vec3 tone=mix(vec3(.60,.62,.69),vec3(.93,.935,.95),smoothstep(.2,.92,sun));
      vec3 paper=vec3(.972,.971,.965);
      vec3 pale=mix(paper,tone,body*.82)+vec3(.05)*smoothstep(.75,1.,sun)*body;
      vec3 col=mix(dark,pale,light);
      col+=(h(gl_FragCoord.xy+time)-.5)/200.;
      gl_FragColor=vec4(col,1.);}`);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function target(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    return {tex, fb, w, h, ok};
  }
  const pair = (w, h) => ({read: target(w, h), write: target(w, h), swap() { [this.read, this.write] = [this.write, this.read]; }});
  const drop = t => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); };

  let vel, dye, prs, div, crl, width = 0, height = 0;
  function build() {
    if (innerWidth === width && Math.abs(innerHeight - height) < 160) return; // ignore mobile toolbar jitter
    width = innerWidth; height = innerHeight;
    [vel, dye, prs].forEach(p => p && (drop(p.read), drop(p.write))); [div, crl].forEach(t => t && drop(t));
    const q = Math.min(1, 1100 / width);
    canvas.width = Math.round(width * q); canvas.height = Math.round(height * q);
    const aspect = width / height, size = n => aspect > 1 ? [Math.round(n * aspect), n] : [n, Math.round(n / aspect)];
    const s = size(small ? 96 : 144), d = size(small ? 320 : 560);
    vel = pair(...s); prs = pair(...s); div = target(...s); crl = target(...s); dye = pair(...d);
  }
  build();
  if (!vel.read.ok) return;

  function use(prog, textures = {}, values = {}) {
    gl.useProgram(prog.p);
    let unit = 0;
    for (const [name, t] of Object.entries(textures)) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(prog.u[name], unit++); }
    for (const [name, v] of Object.entries(values)) {
      if (!prog.u[name]) continue;
      if (typeof v === 'number') gl.uniform1f(prog.u[name], v);
      else if (v.length === 2) gl.uniform2fv(prog.u[name], v);
      else gl.uniform3fv(prog.u[name], v);
    }
  }
  function draw(prog, out) {
    const w = out ? out.w : canvas.width, h = out ? out.h : canvas.height;
    if (prog.u.px) gl.uniform2f(prog.u.px, 1 / w, 1 / h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function puff(x, y, fx, fy, color, radius = .0028) {
    const values = {at: [x, y], aspect: width / height, rad: radius};
    use(splat, {src: vel.read}, {...values, val: [fx, fy, 0]}); draw(splat, vel.write); vel.swap();
    use(splat, {src: dye.read}, {...values, val: color, rad: radius * .8}); draw(splat, dye.write); dye.swap();
  }

  function step(dt) {
    const vpx = [1 / vel.read.w, 1 / vel.read.h];
    const sim = (prog, textures, values, out) => { use(prog, textures, values); draw(prog, out); };
    sim(curl, {vel: vel.read}, {}, crl);
    sim(swirl, {vel: vel.read, crl}, {dt, k: 20}, vel.write); vel.swap();
    sim(diverge, {vel: vel.read}, {}, div);
    sim(scale, {src: prs.read}, {k: .8}, prs.write); prs.swap();
    for (let i = 0; i < (small ? 12 : 20); i++) { sim(pressure, {prs: prs.read, div}, {}, prs.write); prs.swap(); }
    sim(project, {prs: prs.read, vel: vel.read}, {}, vel.write); vel.swap();
    sim(advect, {vel: vel.read, src: vel.read}, {vpx, dt, fade: 1.1}, vel.write); vel.swap();
    sim(advect, {vel: vel.read, src: dye.read}, {vpx, dt, fade: .55}, dye.write); dye.swap();
  }

  /* colour drifts violet, pink, orange, blue as you move */
  const palette = [[.49, .36, 1], [.94, .28, .56], [1, .54, .24], [.25, .72, 1]];
  const tint = (t, k) => {
    const i = Math.floor(t) % palette.length, f = t - Math.floor(t), a = palette[i], b = palette[(i + 1) % palette.length];
    return a.map((v, n) => (v + (b[n] - v) * f) * k);
  };

  let hue = 0, last = null, moved = 0;
  const queue = [];
  function point(x, y) {
    const p = [x / innerWidth, 1 - y / innerHeight];
    if (last && performance.now() - moved < 600) queue.push([last, p]);
    last = p; moved = performance.now();
  }
  addEventListener('pointermove', e => e.pointerType !== 'touch' && point(e.clientX, e.clientY), {passive: true});
  addEventListener('touchstart', e => { last = null; point(e.touches[0].clientX, e.touches[0].clientY); }, {passive: true});
  addEventListener('touchmove', e => point(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
  addEventListener('pointerdown', e => {
    const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; puff(x, y, Math.cos(a) * 220, Math.sin(a) * 220, tint(hue + i * .35, .3)); }
  });

  function stir(dt, now) {
    hue += dt * .22;
    for (const [a, b] of queue.splice(0).slice(-24)) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dist = Math.hypot(dx * width / height, dy);
      if (!dist) continue;
      const n = Math.min(5, 1 + Math.floor(dist / .035));
      for (let i = 1; i <= n; i++) puff(a[0] + dx * i / n, a[1] + dy * i / n, dx * 2400 / n, dy * 2400 / n, tint(hue, Math.min(.55, .2 + dist * 4) / Math.sqrt(n)), .0042);
      hue += dist * .9;
    }
    // two slow plumes keep the smoke alive when the pointer rests
    const idle = now - moved > 1200 ? 1 : .35;
    for (let i = 0; i < 2; i++) {
      const s = now / 1000 * .23 + i * 3.1;
      const x = .5 + .38 * Math.sin(s * 1.3 + i), y = .45 + .36 * Math.sin(s * .9 + i * 2);
      puff(x, y, Math.cos(s * 2.1) * 26, Math.sin(s * 1.7) * 26 + 8, tint(hue + i * 1.7, dt * 2.1 * idle), .006);
    }
  }

  const render = now => { use(show, {dye: dye.read}, {light: root.dataset.theme === 'light' ? 1 : 0, time: now / 1000 % 1000, aspect: width / height}); draw(show, null); };
  // opening burst so there is smoke before the first mouse move
  for (let i = 0; i < 7; i++) puff(.12 + i * .13, .3 + .35 * Math.sin(i * 2.2), Math.cos(i * 1.9) * 320, Math.sin(i * 2.7) * 320, tint(i * .6, .55), .006);
  for (let i = 0; i < 50; i++) step(.016);

  let then = performance.now(), lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; canvas.style.display = 'none'; });
  addEventListener('resize', () => { build(); if (calm) render(0); });
  if (calm) { render(0); new MutationObserver(() => render(0)).observe(root, {attributeFilter: ['data-theme']}); return; }
  requestAnimationFrame(function frame(now) {
    if (lost) return;
    requestAnimationFrame(frame);
    const dt = Math.min((now - then) / 1000, .033);
    if (dt <= 0) return;
    then = now;
    stir(dt, now); step(dt); render(now);
  });
}
try { start(); } catch (err) { console.warn('Smoke background unavailable', err); canvas.style.display = 'none'; }
