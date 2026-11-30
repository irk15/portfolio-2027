import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsapSetup';
import { labExperiments } from '@/data/lab';

export default function Lab() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-lab-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.utils.toArray<HTMLElement>('[data-lab-reveal]').forEach((el, i) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            delay: (i % 3) * 0.06,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 95%', once: true },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="lab" ref={rootRef} className="relative bg-secondary/60 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">3D / Code lab</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Sixteen playable builds. Zero templates.</h2>
          </div>
          <p className="max-w-sm text-sm text-foreground/60">
            Live Three.js and WebXR experiments — vehicle physics, cel-shaded worlds, PBR showrooms, and Meta Quest 3 support.
            Every link opens the real, running build on GitHub Pages.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {labExperiments.map((exp) => (
            <a
              key={exp.id}
              href={exp.url}
              target="_blank"
              rel="noopener noreferrer"
              data-lab-reveal
              data-cursor-hover
              className="group flex flex-col justify-between rounded-2xl bg-card p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-primary/70">{exp.tag}</p>
                <h3 className="mt-2 font-display text-xl font-extrabold tracking-tight transition-colors duration-300 group-hover:text-primary">{exp.title}</h3>
                <p className="mt-2 text-sm text-foreground/60">{exp.summary}</p>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-[11px] text-foreground/40">{exp.stack}</span>
                <span
                  aria-hidden="true"
                  className="text-sm text-foreground/40 transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
                >
                  ↗
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
