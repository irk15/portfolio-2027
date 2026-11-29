import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { DEFAULT_DAY_T, getMood, type Mood } from '@/lib/daynight';

interface DayNightValue {
  t: number;
  setT: (next: number) => void;
  mood: Mood;
  setDrifting: (next: boolean) => void;
}

const DayNightContext = createContext<DayNightValue | null>(null);

export function DayNightProvider({ children }: { children: ReactNode }) {
  const [t, setTState] = useState(DEFAULT_DAY_T);
  const driftingRef = useRef(true);
  const pauseTimeout = useRef<number | null>(null);

  const mood = useMemo(() => getMood(t), [t]);

  const setT = (next: number) => {
    setTState(next);
    driftingRef.current = false;
    if (pauseTimeout.current) window.clearTimeout(pauseTimeout.current);
    pauseTimeout.current = window.setTimeout(() => {
      driftingRef.current = true;
    }, 6000);
  };

  const setDrifting = (next: boolean) => {
    driftingRef.current = next;
  };

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const CYCLE_SECONDS = 140;
    const ticker = (_time: number, deltaMs: number) => {
      if (!driftingRef.current) return;
      setTState((prev) => {
        const next = prev + deltaMs / 1000 / CYCLE_SECONDS;
        return next > 1 ? next - 1 : next;
      });
    };
    gsap.ticker.add(ticker);
    return () => gsap.ticker.remove(ticker);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--mood-bg-top', mood.bgTop);
    root.style.setProperty('--mood-bg-bottom', mood.bgBottom);
    root.style.setProperty('--mood-accent', mood.accent);
    root.style.setProperty('--mood-accent-soft', mood.accentSoft);
  }, [mood]);

  return <DayNightContext.Provider value={{ t, setT, mood, setDrifting }}>{children}</DayNightContext.Provider>;
}

export function useDayNight() {
  const ctx = useContext(DayNightContext);
  if (!ctx) throw new Error('useDayNight must be used within DayNightProvider');
  return ctx;
}
