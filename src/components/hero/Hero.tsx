import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { profile } from '@/data/profile';

const HeroScene = lazy(() => import('./HeroScene'));

const DISCIPLINES = [
  {
    id: 'brand',
    label: 'Brand',
    headline: 'Identity systems that stick.',
    detail: 'Packaging, visual identity, and 3D product direction built for shelf and screen.',
    metric: '01 / BRAND & PACKAGING',
  },
  {
    id: 'web',
    label: 'Web',
    headline: 'Interfaces that feel alive.',
    detail: 'UX research, accessibility, React/TypeScript, and high-converting storefronts.',
    metric: '02 / WEB & UX',
  },
  {
    id: 'motion',
    label: 'Motion',
    headline: 'Stories in 24 frames.',
    detail: 'Motion graphics, AI video direction, storyboards, and GSAP choreography.',
    metric: '03 / MOTION & AI VIDEO',
  },
  {
    id: '3d',
    label: '3D',
    headline: 'Real-time worlds in the browser.',
    detail: 'Three.js, WebGL shaders, WebXR, and interactive spatial experiences.',
    metric: '04 / 3D & WEBGL',
  },
] as const;

function useTorontoTime() {
  const [time, setTime] = useState(() =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setTime(
        new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Toronto',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<(typeof DISCIPLINES)[number]['id']>('brand');
  const torontoTime = useTorontoTime();

  const active = DISCIPLINES.find((d) => d.id === activeId) ?? DISCIPLINES[0];

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-hero-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '[data-hero-reveal]',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.07, delay: 0.12, ease: 'power3.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-8"
    >
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>

      {/* Main editorial grid */}
      <div className="pointer-events-none relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-end gap-10 px-4 py-8 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* Left: Oversized typography + interactive discipline switcher */}
        <div className="flex flex-col items-start text-left lg:col-span-7">
          <div
            data-hero-reveal
            className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-foreground/10 bg-card/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/75 shadow-sm backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {profile.location} · Designer who codes
          </div>

          <h1
            data-hero-reveal
            className="mt-5 font-display font-extrabold tracking-tight text-foreground"
            style={{ fontSize: 'clamp(3.6rem, 10vw, 8.2rem)', lineHeight: 0.88, letterSpacing: '-0.035em' }}
          >
            Rohit
            <span className="block text-primary">Kumar.</span>
          </h1>

          {/* Interactive discipline pills */}
          <div data-hero-reveal className="pointer-events-auto mt-6 flex flex-wrap items-center gap-2">
            {DISCIPLINES.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-md scale-[1.03]'
                      : 'border border-foreground/10 bg-card/75 text-foreground/65 backdrop-blur-sm hover:border-primary/40 hover:text-foreground'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p data-hero-reveal className="mt-4 max-w-lg text-pretty text-base text-foreground/75 sm:text-lg">
            <span className="font-semibold text-foreground">{active.headline}</span> {active.detail}
          </p>

          <div data-hero-reveal className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
            <a
              href="/#work"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[13px] font-semibold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              View selected work
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="/#lab"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card/80 px-6 py-3 text-[13px] font-semibold text-foreground/85 shadow-sm backdrop-blur-md transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Enter the 3D lab
            </a>
          </div>
        </div>

        {/* Right: Floating studio telemetry card */}
        <div data-hero-reveal className="pointer-events-auto lg:col-span-5">
          <div className="rounded-3xl border border-foreground/10 bg-card/75 p-6 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-foreground/10 pb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/55">
              <span>{active.metric}</span>
              <span className="font-mono text-foreground/80">TOR {torontoTime}</span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-background/60 p-3.5">
                <p className="font-display text-2xl font-bold text-foreground">{profile.experienceYears}</p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-foreground/55">In the field</p>
              </div>
              <div className="rounded-2xl bg-background/60 p-3.5">
                <p className="font-display text-2xl font-bold text-foreground">40+</p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-foreground/55">Live builds</p>
              </div>
              <div className="rounded-2xl bg-background/60 p-3.5">
                <p className="font-display text-2xl font-bold text-foreground">4</p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-foreground/55">Disciplines</p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-foreground/60">
              Lounging right over there in 3D — <span className="font-medium text-foreground/85">click any figure in the scene</span> to say hi, or pick a discipline on the left.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        data-hero-reveal
        className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/50 sm:px-8"
      >
        <span>Design · Motion · 3D · Code</span>
        <span className="hidden sm:inline">Scroll to explore ↓</span>
      </div>
    </section>
  );
}
