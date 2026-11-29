export interface MoodStop {
  t: number;
  label: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  sunColor: string;
}

// A dawn → noon → dusk → night arc. The site never goes fully bright —
// every stop stays cinematic/dark, only the hue temperature shifts.
export const moodStops: MoodStop[] = [
  { t: 0, label: 'Dawn', bgTop: '#201a2c', bgBottom: '#4a3b55', accent: '#f2a65a', sunColor: '#ffd9a0' },
  { t: 0.35, label: 'Noon', bgTop: '#0f1522', bgBottom: '#1d2b45', accent: '#eac054', sunColor: '#fff3c4' },
  { t: 0.68, label: 'Dusk', bgTop: '#170d1a', bgBottom: '#3a1f2e', accent: '#e8724f', sunColor: '#ff9d6e' },
  { t: 1, label: 'Night', bgTop: '#06070c', bgBottom: '#11131e', accent: '#4c6fef', sunColor: '#b6c3ff' },
];

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgbToHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const lerpColor = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};

export interface Mood {
  label: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  accentSoft: string;
  sunColor: string;
}

export const getMood = (t: number): Mood => {
  const clamped = Math.max(0, Math.min(1, t));
  let lower = moodStops[0];
  let upper = moodStops[moodStops.length - 1];
  for (let i = 0; i < moodStops.length - 1; i++) {
    if (clamped >= moodStops[i].t && clamped <= moodStops[i + 1].t) {
      lower = moodStops[i];
      upper = moodStops[i + 1];
      break;
    }
  }
  const span = upper.t - lower.t || 1;
  const localT = (clamped - lower.t) / span;
  const accent = lerpColor(lower.accent, upper.accent, localT);
  return {
    label: localT < 0.5 ? lower.label : upper.label,
    bgTop: lerpColor(lower.bgTop, upper.bgTop, localT),
    bgBottom: lerpColor(lower.bgBottom, upper.bgBottom, localT),
    accent,
    accentSoft: `${accent}59`,
    sunColor: lerpColor(lower.sunColor, upper.sunColor, localT),
  };
};

export const DEFAULT_DAY_T = 0.62;
