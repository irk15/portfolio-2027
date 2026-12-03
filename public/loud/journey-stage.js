// Renders the pixel cloud: morphing between stops, drag to turn, cursor pushes pixels aside.
export async function createStage(THREE, shapes, root, canvas, calm) {
  const small = matchMedia('(max-width:1000px)').matches;
  const N = small ? 11000 : 24000;
  const logo = new Image(); logo.src = 'img/rk.png';
  await logo.decode();
  const sets = shapes.build(N, logo);

  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, powerPreference: 'high-performance'});
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 40);
  camera.position.z = 6.2;
  const group = new THREE.Group(); scene.add(group);

  const geo = new THREE.BufferGeometry();
  const from = new Float32Array(sets[0].pos.length), to = new Float32Array(sets[0].pos.length);
  const toneA = new Float32Array(N), toneB = new Float32Array(N), seeds = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) { seeds[i] = Math.random(); from[i] = (Math.random() - .5) * 9; }
  to.set(from);
  const attr = (name, a, n) => { const b = new THREE.BufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, b); return b; };
  const A = attr('position', from, 3), B = attr('target', to, 3), TA = attr('toneA', toneA, 1), TB = attr('toneB', toneB, 1);
  attr('seed', seeds, 3);

  const u = {
    mixer: {value: 1}, time: {value: 0}, size: {value: 1}, mouse: {value: new THREE.Vector2(9, 9)}, push: {value: 0}, aspect: {value: 1},
    quiet: {value: new THREE.Color()}, bright: {value: new THREE.Color()}, accent: {value: new THREE.Color()}
  };
  const material = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec3 target, seed; attribute float toneA, toneB;
      uniform float mixer, time, size, push, aspect; uniform vec2 mouse;
      uniform vec3 quiet, bright, accent;
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float t = clamp((mixer - seed.x * .35) / .65, 0., 1.);
        t = t * t * (3. - 2. * t);
        vec3 p = mix(position, target, t);
        float flight = sin(t * 3.14159);
        p += (seed - .5) * flight * 1.5;                                   // burst apart on the way
        p.xz += vec2(sin(seed.y * 6.28 + t * 5.), cos(seed.z * 6.28 + t * 5.)) * flight * .35;
        p += sin(time * (.5 + seed.y) + seed.zxy * 6.28) * .007;           // breathe
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vec4 clip = projectionMatrix * mv;
        vec2 d = (clip.xy / clip.w - mouse) * vec2(aspect, 1.);
        float near = push * smoothstep(.28, 0., length(d));
        clip.xy += normalize(d + .0001) / vec2(aspect, 1.) * near * .16 * clip.w * (.4 + seed.z);
        gl_Position = clip;
        float tone = t < .5 ? toneA : toneB;
        float glow = 0.;
        if (tone >= 3.) glow = pow(1. - fract(time * .28 - fract(tone)), 7.);   // comet along the flight path
        vec3 c = tone < .5 ? quiet : tone < 1.5 ? bright : accent;
        vColor = mix(c, bright, glow * .8);
        vAlpha = tone < .5 ? .34 : tone < 1.5 ? .78 : .95;
        vAlpha = max(vAlpha, near);
        gl_PointSize = size * (.65 + seed.y * .7) * (1. + near * 1.2 + glow * 2.2) * (6.2 / -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float r = length(gl_PointCoord - .5);
        if (r > .5) discard;
        gl_FragColor = vec4(vColor, vAlpha * smoothstep(.5, .2, r));
      }`
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  group.add(points);

  function paint() {
    const light = document.documentElement.dataset.theme === 'light';
    u.quiet.value.set(light ? '#8d8d90' : '#6d6e75');
    u.bright.value.set(light ? '#111113' : '#e9e9e6');
    u.accent.value.set(light ? '#e2460f' : '#ff5b2e');
    material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    material.needsUpdate = true;
  }
  new MutationObserver(paint).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  paint();

  let home = {x: 0, y: 0, s: 1};
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    u.aspect.value = w / h;
    u.size.value = dpr * (small ? 2.1 : 2.15) * Math.max(.8, Math.min(1.35, h / 700));
    const halfH = Math.tan(19 * Math.PI / 180) * 6.2, halfW = halfH * w / h;
    if (w > 760) {            // text sits on the left: give the cloud the room to its right
      const left = Math.min(.42, 430 / w), room = halfW * 2 * (1 - left);
      home = {x: -halfW + halfW * 2 * left + room / 2, y: .06, s: Math.min(1.12, room / 4.05, halfH * 2 / 3.9)};
    } else {                  // phones: cloud on top, text below
      home = {x: 0, y: halfH * .34, s: Math.min(1, halfW * 2 / 3.6, halfH * 1.05 / 3.1)};
    }
  }
  new ResizeObserver(size).observe(canvas);
  size();

  // name tags pinned to points of the cloud
  const tags = [0, 1].map(() => { const e = document.createElement('span'); e.className = 'jr-tag'; e.setAttribute('aria-hidden', 'true'); root.append(e); return e; });
  const probe = new THREE.Vector3();
  function pin() {
    const labels = sets[current]?.labels || [];
    tags.forEach((e, i) => {
      const l = labels[i];
      e.classList.toggle('on', !!l && progress > .85);
      if (!l) return;
      if (e.textContent !== l[0]) e.textContent = l[0];
      probe.set(...l[1]).applyMatrix4(group.matrixWorld).project(camera);
      const w = canvas.clientWidth, half = e.offsetWidth / 2 + 8;
      const head = root.querySelector('.jr-head'), floor = head.offsetTop + head.offsetHeight + 14;
      e.style.transform = `translate(${Math.max(half, Math.min(w - half, (probe.x + 1) / 2 * w))}px,${Math.max(floor, (1 - probe.y) / 2 * canvas.clientHeight)}px) translate(-50%,-50%)`;
    });
  }

  let current = -1, progress = 1, spin = 0, tilt = 0, vSpin = 0, held = false, lx = 0, ly = 0, targetPush = 0, kick = 0;
  function show(i) {
    if (i === current) return;
    // start from wherever the pixels are right now
    for (let k = 0; k < N; k++) {
      let t = Math.max(0, Math.min(1, (progress - seeds[k * 3] * .35) / .65)); t = t * t * (3 - 2 * t);
      for (let j = k * 3; j < k * 3 + 3; j++) from[j] += (to[j] - from[j]) * t;
      toneA[k] = toneB[k];
    }
    to.set(sets[i].pos); toneB.set(sets[i].tone);
    current = i; progress = calm ? 1 : 0; spin = ((spin + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    A.needsUpdate = B.needsUpdate = TA.needsUpdate = TB.needsUpdate = true;
  }

  const aim = e => {
    const r = canvas.getBoundingClientRect();
    u.mouse.value.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    targetPush = 1;
  };
  canvas.addEventListener('pointerdown', e => { held = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); aim(e); kick = 1; });
  canvas.addEventListener('pointermove', e => {
    aim(e);
    if (!held) return;
    vSpin = (e.clientX - lx) * .006; spin += vSpin;
    tilt = Math.max(-.6, Math.min(.6, tilt + (e.clientY - ly) * .004));
    lx = e.clientX; ly = e.clientY;
  });
  const drop = e => { held = false; if (e.pointerType !== 'mouse') targetPush = 0; };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => targetPush = 0);

  let visible = true, raf = 0, last = 0, time = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!calm) time += dt;
    progress = Math.min(1, progress + dt / 1.9);
    u.mixer.value = progress; u.time.value = time;
    u.push.value += (targetPush - u.push.value) * Math.min(1, dt * 8);
    kick = Math.max(0, kick - dt * 2.4);
    if (!held) { spin += vSpin; vSpin *= .93; spin *= 1 - dt * .55; tilt *= 1 - dt * .8; }
    const sway = calm ? 0 : Math.sin(time * .32) * (current === 6 ? .5 : .26);
    group.position.set(home.x, home.y, 0);
    group.scale.setScalar(home.s * (1 + Math.sin(kick * Math.PI) * .05));
    group.rotation.set(tilt + (current === 3 || current === 5 ? .12 : 0), spin + sway, 0);
    renderer.render(scene, camera);
    pin();
  }
  const run = () => {
    const on = visible && !document.hidden;
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(es => { visible = es.at(-1).isIntersecting; run(); }).observe(root);
  document.addEventListener('visibilitychange', run);
  run();
  return {show};
}
