import { useDayNight } from '@/context/DayNightContext';

export default function DayNightScrubber() {
  const { t, setT, mood } = useDayNight();

  return (
    <div className="w-full max-w-sm">
      <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/50">
        <span>Dawn</span>
        <span className="text-foreground/80 transition-colors" style={{ color: 'var(--mood-accent)' }}>
          {mood.label}
        </span>
        <span>Night</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.001}
        value={t}
        onChange={(e) => setT(Number(e.target.value))}
        aria-label="Scrub the time of day to change the site's mood"
        className="day-night-range w-full"
        style={{ accentColor: mood.accent }}
      />
    </div>
  );
}
