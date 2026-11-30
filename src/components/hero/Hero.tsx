import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { profile } from '@/data/profile';

const HeroScene = lazy(() => import('./HeroScene'));

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-hero-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo('[data-hero-reveal]', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, delay: 0.15, ease: 'power3.out' });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-24">
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-4 text-center sm:px-8">
        <p data-hero-reveal className="rounded-full bg-card/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/60 shadow-sm backdrop-blur-sm">
          {profile.location} · Designer who codes
        </p>

        <h1
          data-hero-reveal
          className="mt-4 font-display font-extrabold text-foreground"
          style={{ fontSize: 'clamp(3.4rem, 13vw, 9rem)', lineHeight: 0.92, letterSpacing: '-0.03em' }}
        >
          Rohit Kumar
        </h1>

        <p data-hero-reveal className="mt-4 max-w-md text-pretty text-base text-foreground/70 sm:text-lg">
          Brand identity, AI video, web design, and real-time 3D. {profile.experienceYears} in the field — lounging right over
          there.
        </p>

        <div data-hero-reveal className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/#work"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-[13px] font-medium text-primary-foreground shadow-md transition-transform hover:-translate-y-0.5"
          >
            View selected work
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href="/#lab"
            className="inline-flex items-center gap-2 rounded-full bg-card/85 px-6 py-2.5 text-[13px] font-medium text-foreground/80 shadow-sm backdrop-blur-sm transition-colors hover:text-primary"
          >
            Enter the 3D lab
          </a>
        </div>
      </div>

      <div data-hero-reveal className="relative z-10 mx-auto mt-auto flex w-full max-w-6xl items-center justify-between px-4 pb-8 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground/50 sm:px-8">
        <span>Design · Motion · 3D · Code</span>
        <span className="hidden sm:inline">Click a figure to say hi</span>
      </div>
    </section>
  );
}
