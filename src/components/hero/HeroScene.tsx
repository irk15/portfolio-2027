import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const SKIN_TONES = ['#f0c9a0', '#e8b08a', '#c98456', '#8a5a3c', '#f6dcc0'];
const OUTFITS = ['#e2654b', '#f0b94a', '#3f6b52', '#2f3b6b', '#f3ede1', '#8ea06a', '#c45b7a'];

function pick(arr: string[], seed: number) {
  return arr[Math.floor(seed * arr.length) % arr.length];
}

function makeToonGradientTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  [90, 150, 205, 255].forEach((v, i) => {
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(i, 0, 1, 1);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

type Pose = 'lying' | 'sitting' | 'sitting-guitar';

function makeFigure(pose: Pose, seed: number, gradientMap: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const skin = new THREE.MeshToonMaterial({ color: pick(SKIN_TONES, seed), gradientMap });
  const outfit = new THREE.MeshToonMaterial({ color: pick(OUTFITS, seed * 1.7 + 0.2), gradientMap });
  const prop = new THREE.MeshToonMaterial({ color: '#6b4a32', gradientMap });

  const HEAD_R = 0.26;

  if (pose === 'lying') {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 4, 10), outfit);
    torso.rotation.z = Math.PI / 2;
    torso.position.set(0, 0.24, 0);
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 14, 14), skin);
    head.position.set(0.68, 0.25, 0);
    group.add(head);

    const legGeo = new THREE.CapsuleGeometry(0.11, 0.45, 4, 8);
    const legL = new THREE.Mesh(legGeo, skin);
    legL.rotation.z = Math.PI / 2;
    legL.position.set(-0.64, 0.22, 0.1);
    legL.rotation.y = 0.15;
    const legR = legL.clone();
    legR.position.z = -0.1;
    legR.rotation.y = -0.15;
    group.add(legL, legR);
  } else {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.4, 4, 10), outfit);
    torso.position.y = 0.46;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 14, 14), skin);
    head.position.y = 0.95;
    group.add(head);

    const legGeo = new THREE.CapsuleGeometry(0.12, 0.42, 4, 8);
    const legL = new THREE.Mesh(legGeo, skin);
    legL.rotation.x = Math.PI / 2;
    legL.position.set(0.18, 0.22, 0.32);
    const legR = legL.clone();
    legR.position.x = -0.18;
    group.add(legL, legR);

    if (pose === 'sitting-guitar') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 14), prop);
      body.rotation.x = Math.PI / 2.3;
      body.position.set(0, 0.55, 0.45);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.05), prop);
      neck.position.set(0, 0.72, 0.8);
      neck.rotation.x = -0.5;
      group.add(body, neck);
    }
  }

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return group;
}

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const basePos = new THREE.Vector3(0, 16.5, 18.5);
    camera.position.copy(basePos);
    camera.lookAt(0, 0, 2.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#fdf6e3', '#8ea06a', 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff4da', 1.7);
    sun.position.set(5, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.radius = 4;
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(13, 56), new THREE.MeshToonMaterial({ color: '#c9da9c' }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const gradientMap = makeToonGradientTexture();
    // Kept clear of the headline's footprint (roughly x:[-4,4], z:[-3,1]) so the
    // 3D figures read as a lawn *below* the text, not debris behind it.
    const layout: { pose: Pose; x: number; z: number; r: number; seed: number; scale?: number }[] = [
      { pose: 'lying', x: -6.6, z: 1.4, r: 0.4, seed: 0.1 },
      { pose: 'lying', x: -3.9, z: 4.4, r: -0.6, seed: 0.42 },
      { pose: 'sitting-guitar', x: 0, z: 4.9, r: 0.15, seed: 0.68, scale: 1.05 },
      { pose: 'sitting', x: -5.8, z: -0.8, r: -1.0, seed: 0.81, scale: 0.9 },
      { pose: 'lying', x: 4.6, z: 2.1, r: 1.2, seed: 0.25 },
      { pose: 'sitting', x: 6.4, z: 4.1, r: -0.3, seed: 0.55, scale: 0.85 },
      { pose: 'sitting', x: 6.9, z: 0.4, r: 0.9, seed: 0.93, scale: 0.8 },
      { pose: 'lying', x: 2.3, z: 5.4, r: -1.4, seed: 0.33, scale: 0.9 },
    ];

    const figures: THREE.Group[] = [];
    layout.forEach((item) => {
      const fig = makeFigure(item.pose, item.seed, gradientMap);
      fig.position.set(item.x, 0, item.z);
      fig.rotation.y = item.r;
      fig.scale.setScalar(item.scale ?? 1);
      scene.add(fig);
      figures.push(fig);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let targetOffsetX = 0;
    let targetOffsetY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (!reduceMotion) {
        targetOffsetX = pointer.x * 1.4;
        targetOffsetY = pointer.y * 0.6;
      }
    };

    const bounce = (group: THREE.Group) => {
      gsap.killTweensOf(group.scale);
      const base = group.scale.x;
      gsap
        .timeline()
        .to(group.scale, { x: base * 1.2, y: base * 0.78, z: base * 1.2, duration: 0.14, ease: 'power2.out' })
        .to(group.scale, { x: base * 0.9, y: base * 1.18, z: base * 0.9, duration: 0.18, ease: 'power2.out' })
        .to(group.scale, { x: base, y: base, z: base, duration: 0.3, ease: 'elastic.out(1, 0.5)' });
    };

    const onClick = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(figures, true);
      if (intersects.length > 0) {
        let obj: THREE.Object3D | null = intersects[0].object;
        while (obj && !figures.includes(obj as THREE.Group)) obj = obj.parent;
        if (obj) bounce(obj as THREE.Group);
      }
    };

    mount.addEventListener('pointermove', onPointerMove);
    mount.addEventListener('pointerdown', onClick);

    // On narrow (portrait) screens the horizontal frustum shrinks, so the
    // wide scatter of figures runs off-frame. Zoom the camera out along its
    // own line of sight to keep the whole lawn in view.
    let zoom = 1;
    const resize = () => {
      const { clientWidth, clientHeight } = mount;
      renderer.setSize(clientWidth, clientHeight);
      const aspect = clientWidth / clientHeight;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      zoom = aspect < 0.8 ? Math.min(1.55, 0.85 / aspect) : 1;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    let curX = 0;
    let curY = 0;
    const tick = () => {
      if (!reduceMotion) {
        curX += (targetOffsetX - curX) * 0.05;
        curY += (targetOffsetY - curY) * 0.05;
      }
      camera.position.set((basePos.x + curX) * zoom, (basePos.y + curY) * zoom, basePos.z * zoom);
      camera.lookAt(curX * 0.3, 0, 2.2);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerdown', onClick);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="An illustrated 3D scene of people relaxing on a sunny lawn — click a figure to see it bounce"
      className="absolute inset-0 h-full w-full cursor-pointer"
    />
  );
}
