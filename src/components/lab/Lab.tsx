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
    <section id="lab" ref={rootRef} className="relative border-t border-foreground/10 bg-black/20 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.3em] text-foreground/45">3D / Code lab</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Sixteen playable builds. Zero templates.</h2>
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
              className="group flex flex-col justify-between rounded-xl border border-foreground/10 bg-foreground/[0.02] p-5 transition-colors duration-300 hover:border-[var(--mood-accent)]"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground/40">{exp.tag}</p>
                <h3 className="mt-2 font-serif text-xl transition-colors duration-300 group-hover:text-[var(--mood-accent)]">
                  {exp.title}
                </h3>
                <p className="mt-2 text-sm text-foreground/60">{exp.summary}</p>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-[10px] text-foreground/35">{exp.stack}</span>
                <span
                  aria-hidden="true"
                  className="font-mono text-sm text-foreground/40 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--mood-accent)]"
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
