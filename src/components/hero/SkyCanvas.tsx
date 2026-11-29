import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useDayNight } from '@/context/DayNightContext';
import { moodStops, getMood } from '@/lib/daynight';

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uSun;
  uniform float uDayT;
  uniform float uTime;
  uniform float uAspect;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vUv;
    vec3 sky = mix(uTop, uBottom, pow(uv.y, 0.85));

    // Sun/moon arc: rises on the left as uDayT -> 0, sets on the right as uDayT -> 1
    vec2 pos = vec2(0.5, 0.78);
    float arc = sin(uDayT * 3.14159265);
    pos.x = mix(0.12, 0.88, uDayT);
    pos.y = 0.18 + arc * 0.62;

    vec2 st = vec2(uv.x * uAspect, uv.y);
    vec2 sp = vec2(pos.x * uAspect, pos.y);
    float d = distance(st, sp);

    float core = smoothstep(0.05, 0.0, d - 0.025);
    float glow = smoothstep(0.42, 0.0, d);
    vec3 col = sky + uSun * core * 1.2 + uSun * glow * 0.22;

    // Stars, fading in toward night — small soft points, jittered within each cell
    float starAmount = smoothstep(0.55, 0.95, uDayT);
    if (starAmount > 0.0) {
      vec2 density = vec2(90.0, 55.0);
      vec2 gUv = vec2(uv.x * uAspect, uv.y) * density;
      vec2 cell = floor(gUv);
      vec2 local = fract(gUv) - 0.5;
      float n = hash(cell);
      vec2 jitter = vec2(hash(cell + 11.1), hash(cell + 37.7)) - 0.5;
      local -= jitter * 0.7;
      float dist = length(local);
      float isStar = step(0.978, n);
      float twinkle = 0.45 + 0.55 * (sin(uTime * 1.6 + n * 60.0) * 0.5 + 0.5);
      float star = isStar * smoothstep(0.12, 0.0, dist) * twinkle * starAmount;
      col += vec3(star) * 0.85;
    }

    // subtle film grain
    float grain = (hash(uv * uTime * 60.0) - 0.5) * 0.02;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const hexToVec3 = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export default function SkyCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { t } = useDayNight();
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const first = moodStops[0];
    const uniforms = {
      uTop: { value: hexToVec3(first.bgTop) },
      uBottom: { value: hexToVec3(first.bgBottom) },
      uSun: { value: hexToVec3(first.sunColor) },
      uDayT: { value: tRef.current },
      uTime: { value: 0 },
      uAspect: { value: 1 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(quad);

    const resize = () => {
      const { clientWidth, clientHeight } = mount;
      renderer.setSize(clientWidth, clientHeight);
      uniforms.uAspect.value = clientWidth / clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let raf = 0;
    const clock = new THREE.Clock();
    const colorCache = new Map<string, THREE.Vector3>();
    const toVec3 = (hex: string) => {
      let v = colorCache.get(hex);
      if (!v) {
        v = hexToVec3(hex);
        colorCache.set(hex, v);
      }
      return v;
    };

    const tick = () => {
      const mood = getMood(tRef.current);
      uniforms.uTop.value.copy(toVec3(mood.bgTop));
      uniforms.uBottom.value.copy(toVec3(mood.bgBottom));
      uniforms.uSun.value.copy(toVec3(mood.sunColor));
      uniforms.uDayT.value = tRef.current;
      if (!reduceMotion) uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      material.dispose();
      quad.geometry.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full overflow-hidden" />;
}
