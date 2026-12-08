// Live 3D packaging: the SpikeShields pouch and the Butterlicious jar, drawn from the same artwork as the flat spec slides.
import * as T from './three.js';
import {drawPouchFront, drawPouchBack, drawLabelWrap, LABELS, fontsReady, loadImg, tintLogo} from './art.js?v=2';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

function canWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
function flat(el) {
  el.classList.add('flat');
  const src = el.dataset.poster; if (!src || el.querySelector('img.poster')) return;
  const i = new Image(); i.className = 'poster'; i.alt = ''; i.src = src; el.prepend(i);
}

function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

// renderer, studio light, drag to turn with a little inertia, idle spin, paused off screen
function stage(el, {fov = 30, pos = [0, 0, 3.6], look = [0, 0, 0], exposure = 1.05, tilt = .22, env = .6}) {
  const canvas = el.querySelector('canvas');
  const r = new T.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__shot});
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = exposure; r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = env;
  const cam = new T.PerspectiveCamera(fov, 1, .1, 60); cam.position.set(...pos); cam.lookAt(...look);
  const tiltG = new T.Group(), spin = new T.Group(); tiltG.add(spin); scene.add(tiltG);

  let yaw = -.45, vel = 0, pitch = 0, drag = null, rest = 0, t = 0, last = performance.now(), on = false, raf = 0;
  canvas.addEventListener('pointerdown', e => { drag = {x: e.clientX, y: e.clientY}; canvas.setPointerCapture(e.pointerId); el.classList.add('held', 'used'); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = {x: e.clientX, y: e.clientY};
    vel = dx * .01; yaw += vel; pitch = Math.max(-tilt, Math.min(tilt, pitch + dy * .004));
  });
  const up = () => { drag = null; rest = 0; el.classList.remove('held'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(el); size();

  const api = {scene, spin, r, cam, tick: null, frame: () => {}};
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (!drag) {
      rest += dt; vel *= Math.pow(.02, dt); yaw += vel;
      if (rest > 1.6 && !calm) yaw += dt * .32 * Math.min(1, (rest - 1.6));
      pitch *= Math.pow(.2, dt);
    }
    spin.rotation.y = yaw; tiltG.rotation.x = pitch;
    spin.position.y = calm ? 0 : Math.sin(t * 1.1) * .025;
    api.tick?.(t, dt);
    r.render(scene, cam);
  }
  const run = () => { if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(es => { on = es.at(-1).isIntersecting; on ? run() : halt(); }).observe(el);
  document.addEventListener('visibilitychange', () => document.hidden ? halt() : run());
  api.render = () => r.render(scene, cam);
  api.setYaw = v => { yaw = v; };
  return api;
}

function floor(scene, y, w, d) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({map: shadowTex(), transparent: true, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.position.y = y; scene.add(m); return m;
}

/* the SpikeShields pouch: a pillowed foil pack with the printed front and back */
export async function mountPouch(el) {
  if (!canWebGL()) return flat(el);
  try {
    await fontsReady(['800 40px Montserrat', '700 40px Montserrat', '600 40px Montserrat', '500 40px Montserrat']);
    const S = stage(el, {fov: 30, pos: [0, .1, 3.25], look: [0, 0, 0], exposure: .86, env: .5});
    const art = fn => { const c = document.createElement('canvas'); c.width = 1000; c.height = 1380; fn(c); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const W = 1, H = 1.38, D = .16, geo = new T.BoxGeometry(W, H, D, 60, 80, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const nx = x / (W / 2), ny = y / (H / 2);
      let puff = Math.sqrt(Math.max(0, 1 - nx ** 6)) * Math.sqrt(Math.max(0, 1 - ny ** 8));
      if (ny > .9) puff *= Math.max(0, (.97 - ny) / .07);                 // the crimped top seal
      if (ny < -.93) puff *= Math.max(0, (ny + .985) / .055);              // and the bottom seal
      p.setZ(i, Math.sign(z) * (.004 + .074 * puff));
    }
    geo.computeVertexNormals();
    const foil = map => new T.MeshPhysicalMaterial({map, roughness: .42, metalness: 0, clearcoat: .55, clearcoatRoughness: .28});
    const edge = new T.MeshPhysicalMaterial({color: '#0d0d12', roughness: .4, clearcoat: .5});
    const pouch = new T.Mesh(geo, [edge, edge, edge, edge, foil(art(drawPouchFront)), foil(art(drawPouchBack))]);
    S.spin.add(pouch);
    const key = new T.DirectionalLight('#ffe9f2', 1.15); key.position.set(-2.2, 2.4, 3); S.scene.add(key);
    const rim = new T.DirectionalLight('#ff8cc0', 1.1); rim.position.set(2.5, 1, -2.5); S.scene.add(rim);
    S.scene.add(new T.AmbientLight('#ffffff', .12));
    floor(S.scene, -.86, 1.6, .6);
    el.classList.add('live');
    return S;
  } catch (err) { console.warn('3D pouch unavailable', err); flat(el); }
}

/* the Butterlicious jar: amber body, matte lid, wrap label that can be swapped across the range */
export async function mountJar(el, buttons) {
  if (!canWebGL()) return flat(el);
  try {
    await fontsReady(['500 40px Poppins', '600 40px Poppins', '400 40px Poppins']);
    const logo = tintLogo(await loadImg(new URL('./img/bl-wordmark.png', import.meta.url).href));
    const S = stage(el, {fov: 28, pos: [0, 1.3, 5.6], look: [0, .02, 0], exposure: .84, tilt: .12, env: .45});
    const g = new T.Group(); g.position.y = -.74; S.spin.add(g);
    const body = new T.LatheGeometry([[0, 0], [.9, 0], [.975, .025], [1, .08], [1, 1.08], [.985, 1.12], [.955, 1.14], [.955, 1.18], [0, 1.18]].map(([x, y]) => new T.Vector2(x, y)), 128);
    g.add(new T.Mesh(body, new T.MeshPhysicalMaterial({color: '#C98868', roughness: .16, clearcoat: 1, clearcoatRoughness: .08, metalness: 0})));
    const lid = new T.LatheGeometry([[0, 0], [1.02, 0], [1.04, .01], [1.05, .04], [1.05, .3], [1.045, .35], [1.02, .385], [.96, .4], [0, .4]].map(([x, y]) => new T.Vector2(x, y)), 128);
    const lidM = new T.Mesh(lid, new T.MeshPhysicalMaterial({color: '#B9A29A', roughness: .6, clearcoat: .2, clearcoatRoughness: .5}));
    lidM.position.y = 1.1; g.add(lidM);
    const c = document.createElement('canvas'); c.width = 4096; c.height = 600;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const label = new T.Mesh(new T.CylinderGeometry(1.006, 1.006, .9, 160, 1, true, Math.PI, Math.PI * 2), new T.MeshPhysicalMaterial({map: tex, roughness: .5, clearcoat: .35, clearcoatRoughness: .4}));
    label.position.y = .6; g.add(label);
    const key = new T.DirectionalLight('#fff1e2', 1.5); key.position.set(-2.6, 3.2, 3.4); S.scene.add(key);
    const warm = new T.DirectionalLight('#ffb070', 1.2); warm.position.set(3, .6, -2); S.scene.add(warm);
    S.scene.add(new T.AmbientLight('#fff2e6', .15));
    floor(S.scene, -.75, 3.4, 1.4);
    const show = k => { drawLabelWrap(c, LABELS[k], logo); tex.needsUpdate = true; buttons?.forEach(b => b.setAttribute('aria-pressed', b.dataset.label === k)); };
    show(buttons?.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.label || 'cloud');
    buttons?.forEach(b => b.addEventListener('click', () => { show(b.dataset.label); S.setYaw(0); }));
    S.setYaw(-.2);
    el.classList.add('live');
    return S;
  } catch (err) { console.warn('3D jar unavailable', err); flat(el); }
}
