import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import DayNightScrubber from './DayNightScrubber';
import { profile } from '@/data/profile';

const SkyCanvas = lazy(() => import('./SkyCanvas'));

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (reduceMotion) {
        gsap.set('[data-hero-reveal]', { opacity: 1, y: 0 });
        return;
      }
      tl.fromTo('[data-hero-reveal]', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09, delay: 0.15 });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pt-28 pb-10 sm:px-8">
      <Suspense fallback={null}>
        <SkyCanvas />
      </Suspense>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-background" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center">
        <p data-hero-reveal className="mb-5 font-mono text-[12px] uppercase tracking-[0.3em] text-foreground/55">
          {profile.location} — Designer who codes
        </p>

        <h1 className="font-serif text-[13vw] leading-[0.92] font-medium tracking-tight sm:text-[9vw] lg:text-[7.2rem]">
          <span data-hero-reveal className="block">
            Rohit
          </span>
          <span data-hero-reveal className="block italic" style={{ color: 'var(--mood-accent)' }}>
            Kumar
          </span>
        </h1>

        <p data-hero-reveal className="mt-7 max-w-xl text-pretty text-base text-foreground/70 sm:text-lg">
          A multimedia designer and creative coder in Toronto — brand identity, AI video, web design, and real-time 3D,
          carried by the same hand from sketch to shipped code. {profile.experienceYears} in the field.
        </p>

        <div data-hero-reveal className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="/#work"
            className="group inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-[12px] uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
            style={{ background: 'var(--mood-accent)' }}
          >
            View selected work
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href="/#lab"
            className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-6 py-3 font-mono text-[12px] uppercase tracking-[0.14em] text-foreground/80 transition-colors hover:border-[var(--mood-accent)] hover:text-[var(--mood-accent)]"
          >
            Enter the 3D lab
          </a>
        </div>
      </div>

      <div data-hero-reveal className="mx-auto flex w-full max-w-7xl flex-col gap-6 pt-10 sm:flex-row sm:items-end sm:justify-between">
        <DayNightScrubber />
        <dl className="flex gap-8 font-mono text-[12px] uppercase tracking-[0.1em] text-foreground/55">
          <div>
            <dt className="mb-1 text-foreground/35">Discipline</dt>
            <dd>Design · Motion · 3D · Code</dd>
          </div>
          <div className="hidden sm:block">
            <dt className="mb-1 text-foreground/35">Based in</dt>
            <dd>Toronto, Canada</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
