// One continuous world: nine places along a path, a camera that travels between them, and tappable points.
const GAP = 15.5, PATH_Z = 3.55;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// fold all the still parts of a scene into one mesh per material, so it draws quickly on modest laptops
function merge(T, group, keep) {
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert(), bins = new Map();
  group.traverse(o => {
    if (!o.isMesh) return;
    for (let p = o; p && p !== group; p = p.parent) if (keep.includes(p) || p.userData.case) return;
    const key = o.material.uuid + o.castShadow;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(o);
  });
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    const parts = list.map(o => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inverse.clone().multiply(o.matrixWorld)));
    const geo = T.mergeGeometries(parts);
    if (!geo) continue;
    const one = new T.Mesh(geo, list[0].material);
    one.castShadow = list[0].castShadow; one.receiveShadow = true;
    list.forEach(o => o.removeFromParent());
    group.add(one);
  }
}

export async function createWorld(T, sets, root, canvas, stops, {calm, onSpot, onCase}) {
  const small = matchMedia('(max-width:1000px)').matches;
  const logo = new Image(); logo.src = 'img/rk.png';
  await Promise.all([logo.decode(), document.fonts.ready]);

  const renderer = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), .04).texture;
  scene.fog = new T.Fog('#000', 20, 40);
  const camera = new T.PerspectiveCamera(30, 1, .5, 120);

  const sky = new T.HemisphereLight('#fff', '#444', 1); scene.add(sky);
  const sun = new T.DirectionalLight('#fff', 2);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 35});
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const fill = new T.DirectionalLight('#8fb0ff', .5); fill.position.set(-6, 4, -3); scene.add(fill);
  const warm = new T.PointLight('#ffb066', 0, 12, 1.6); scene.add(warm);   // lamplight at night, follows the camera

  const k = sets.makeKit(T);
  const soil = k.mat('#222', .95), turf = k.mat('#333', .95), road = k.mat('#555', .9), rim = k.mat('#ff5b2e', .5, 0, {emissive: '#ff5b2e', emissiveIntensity: .35});
  const places = sets.builders.map((build, i) => {
    const group = new T.Group();
    group.position.set(i * GAP, 0, i % 2 ? -.9 : 0);
    scene.add(group);
    // an island with a soft edge
    const slab = (rt, rb, h, m, y) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 80), m); o.position.y = y; o.scale.z = .82; o.receiveShadow = true; group.add(o); };
    slab(5.35, 5.35, .18, turf, -.09); slab(5.3, 3.7, 1.0, soil, -.68);
    const info = build(k, group, logo);
    merge(T, group, info.keep || []);
    return {group, ...info};
  });

  // the path that joins everything
  const nodes = places.map(p => new T.Vector3(p.group.position.x, .015, p.group.position.z + PATH_Z - .3));
  const curve = new T.CatmullRomCurve3(nodes, false, 'catmullrom', .4);
  const at = u => curve.getPoint(clamp(u / (places.length - 1), 0, 1));
  const step = new T.BoxGeometry(.34, .03, .36), dot = new T.CylinderGeometry(.07, .07, .03, 12);
  for (let i = 0, n = (places.length - 1) * 30; i <= n; i++) {
    const u = i / n * (places.length - 1), sea = u > 2.68 && u < 3.32, p = at(u), q = at(u + .02);
    const o = new T.Mesh(sea ? dot : step, sea ? rim : road);
    if (sea && i % 2) continue;
    o.position.copy(p); o.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); o.receiveShadow = true;
    if (sea) o.position.y = .22;
    scene.add(o);
  }
  places.forEach((_, i) => {           // a marker where each chapter begins
    const p = at(i), ring = new T.Mesh(new T.TorusGeometry(.42, .03, 8, 40), rim);
    ring.position.set(p.x, i === 3 ? .24 : .045, p.z); ring.rotation.x = Math.PI / 2; scene.add(ring);
  });
  const walker = sets.makeWalker(k); scene.add(walker.root);


  function paint() {
    const light = document.documentElement.dataset.theme === 'light';
    const bg = getComputedStyle(document.body).getPropertyValue('--bg').trim() || (light ? '#f5f5f3' : '#0b0b0c');
    scene.fog.color.set(bg);
    turf.color.set(light ? '#dedbd2' : '#2c2d33'); soil.color.set(light ? '#b9b3a6' : '#18191d'); road.color.set(light ? '#a7a296' : '#6a6b73');
    sky.color.set(light ? '#ffffff' : '#a9b8e8'); sky.groundColor.set(light ? '#b8a68e' : '#241c18'); sky.intensity = light ? 1.05 : .55;
    sun.color.set(light ? '#fff2dc' : '#ffd2a1'); sun.intensity = light ? 2.1 : 1.5;
    fill.intensity = light ? .35 : .8; warm.intensity = light ? 0 : 7;
    scene.environmentIntensity = light ? .5 : .25;
    renderer.toneMappingExposure = light ? .95 : 1.12;
    k.front?.color.set(light ? '#1b1c20' : '#f4f2ee');
    k.glows.forEach(g => g.m.emissiveIntensity = light ? g.day : g.night);
  }
  new MutationObserver(paint).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  paint();

  /* ---------- framing ---------- */
  let W = 1, H = 1, base = 20, shiftX = 0, shiftY = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const k30 = 2 * Math.tan(15 * Math.PI / 180);
    if (W > 760) {                   // story on the left, so the scene sits in the room to the right
      const card = Math.min(430, W * .4);
      shiftX = card / 2 - 8; shiftY = -8;
      base = Math.max(10.4 * H / (k30 * (W - card)), 7.2 * H / (k30 * (H - 150)));
    } else {                         // phones: scene on top, story underneath
      const room = H * .4;
      shiftX = 0; shiftY = H * .5 - (92 + room / 2);
      base = Math.max(9.4 * H / (k30 * W), 5.6 * H / (k30 * room));
    }
    camera.setViewOffset(W, H, -shiftX, shiftY, W, H);
  }
  new ResizeObserver(size).observe(canvas);
  size();

  /* ---------- travel ---------- */
  let current = 0, from = 0, trip = 1, tripTime = 1, u = 0, uFrom = 0;
  let azimuth = 0, elevation = .36, dragA = 0, dragE = 0, focus = null, zoom = 0;
  const look = new T.Vector3(), eye = new T.Vector3(), spotAt = new T.Vector3();

  const buttons = [];
  function makeSpots(i) {
    buttons.splice(0).forEach(b => b.el.remove());
    Object.entries(places[i].spots).forEach(([key, pos], n) => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'jr-spot'; el.style.setProperty('--n', n);
      el.innerHTML = `<i>${n + 1}</i><span>${stops[i].spots[key][0]}</span>`;
      el.setAttribute('aria-label', stops[i].spots[key][0]);
      el.addEventListener('click', () => pick(focus === key ? null : key));
      root.append(el);
      buttons.push({el, key, pos: new T.Vector3(...pos).add(places[i].group.position)});
    });
  }
  function pick(key) {
    focus = key;
    buttons.forEach(b => b.el.setAttribute('aria-pressed', b.key === key));
    onSpot(key);
  }
  function show(i, jump) {
    if (i === current && !jump) return;
    from = current; current = i; uFrom = u; dragA = dragE = 0; pick(null);
    const far = Math.abs(i - uFrom);
    tripTime = calm || jump ? .001 : Math.min(3.4, 1.5 + far * .38);
    trip = 0;
    makeSpots(i);
  }

  /* ---------- drag to look around, tap a screen to open the project ---------- */
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let held = null;
  const caseAt = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ndc, camera);
    let o = ray.intersectObject(places[current].group, true)[0]?.object;
    while (o && !o.userData.case) o = o.parent;
    return o?.userData.case;
  };
  canvas.addEventListener('pointerdown', e => { held = {x: e.clientX, y: e.clientY, a: dragA, e: dragE, moved: false}; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!held) { if (e.pointerType === 'mouse') canvas.style.cursor = caseAt(e) ? 'pointer' : ''; return; }
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    if (Math.hypot(dx, dy) > 5) held.moved = true;
    dragA = clamp(held.a - dx * .005, -.85, .85);
    if (e.pointerType === 'mouse') dragE = clamp(held.e + dy * .003, -.2, .4);
  });
  canvas.addEventListener('pointerup', e => {
    if (held && !held.moved) { const slug = caseAt(e); if (slug) onCase(slug); else if (focus) pick(null); }
    held = null;
  });
  canvas.addEventListener('pointercancel', () => held = null);

  /* ---------- frame ---------- */
  let visible = true, raf = 0, last = 0, time = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    time += dt;
    trip = Math.min(1, trip + dt / tripTime);
    const e = ease(trip), was = u;
    u = uFrom + (current - uFrom) * e;
    const speed = Math.abs(u - was) / dt;

    // camera: follows the path, lifts away mid-journey, leans toward a tapped point
    const a = Math.floor(u), b = Math.min(places.length - 1, a + 1), f = u - a;
    const pa = places[a].group.position, pb = places[b].group.position;
    look.set(pa.x + (pb.x - pa.x) * f, 1.62, pa.z + (pb.z - pa.z) * f);
    const lift = Math.sin(Math.PI * trip) * Math.min(1, Math.abs(current - uFrom)) * (trip < 1 ? 1 : 0);
    const chosen = focus && buttons.find(x => x.key === focus);
    zoom += ((chosen ? 1 : 0) - zoom) * Math.min(1, dt * 4);
    if (chosen) spotAt.copy(chosen.pos);
    look.lerp(spotAt, zoom * .75);
    const sway = calm ? 0 : Math.sin(time * .23) * .13 * (1 - zoom);
    azimuth += (dragA + sway - azimuth) * Math.min(1, dt * 5);
    elevation += (.34 + dragE - elevation) * Math.min(1, dt * 5);
    const dist = base * (1 + lift * .22) * (1 - zoom * (small ? .3 : .4));
    eye.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation)).multiplyScalar(dist).add(look);
    camera.position.copy(eye); camera.lookAt(look);
    scene.fog.near = dist + 4.5; scene.fog.far = dist + 17;
    sun.position.set(look.x + 5, 11, look.z + 8); sun.target.position.set(look.x, 0, look.z);
    warm.position.set(look.x - 1, 3.4, look.z + 1.2);

    places.forEach((p, i) => {
      p.group.visible = Math.abs(i - u) < 1.9;
      if (p.group.visible) p.update?.(time, calm);
    });

    // the walker: on the path while travelling, beside the scene once he arrives
    const place = places[current], arrived = clamp((trip - .72) / .28, 0, 1), leaving = clamp(1 - trip / .2, 0, 1);
    const road = at(u), spot = new T.Vector3().copy(road);
    const stand = place.stand, prev = places[from].stand;
    let face = current >= uFrom ? Math.PI / 2 : -Math.PI / 2;
    if (stand && arrived > 0) {
      const s = ease(arrived);
      spot.lerp(new T.Vector3(place.group.position.x + stand[0], 0, place.group.position.z + stand[1]), s);
      face += (stand[2] - face) * s;
    } else if (prev && leaving > 0) spot.lerp(new T.Vector3(places[from].group.position.x + prev[0], 0, places[from].group.position.z + prev[1]), leaving);
    const walking = clamp(speed * 2.5, 0, 1) || (arrived > 0 && arrived < 1 ? .7 : 0);
    walker.root.position.copy(spot);
    walker.root.rotation.y = trip >= 1 && stand ? stand[2] : face;
    walker.root.visible = !(u > 2.6 && u < 3.4);          // over the sea he is in the plane
    walker.pose(time, trip >= 1 ? 0 : walking, calm);

    renderer.render(scene, camera);

    const ready = trip > .82;
    for (const s of buttons) {
      spotAt.copy(s.pos).project(camera);
      const x = (spotAt.x + 1) / 2 * W, y = (1 - spotAt.y) / 2 * H;
      s.el.classList.toggle('on', ready && x > 18 && x < W - 18 && y > 70 && y < H - 90);
      s.el.classList.toggle('flip', x > W - 190);
      s.el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    }
    if (chosen) spotAt.copy(chosen.pos);
  }
  const run = () => {
    const on = visible && !document.hidden;
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(es => { visible = es.at(-1).isIntersecting; run(); }).observe(root);
  document.addEventListener('visibilitychange', run);
  makeSpots(0);
  run();
  return {show, pick, info: () => ({calls: renderer.info.render.calls, triangles: renderer.info.render.triangles})};
}
