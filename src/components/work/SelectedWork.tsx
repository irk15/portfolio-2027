import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsapSetup';
import { projects, featuredProjects } from '@/data/projects';
import WorkRow from './WorkRow';

export default function SelectedWork() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);
  const rest = projects.filter((p) => !p.featured);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          },
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [showAll]);

  return (
    <section id="work" ref={rootRef} className="relative px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">Selected work</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Eighteen projects, one hand on every layer.</h2>
          </div>
          <p className="max-w-xs text-sm text-foreground/60">
            Branding, UX research, web development, AI-assisted advertising, and real-time 3D — spanning agency, freelance, and
            studio work from Kerala to Kingston to Toronto.
          </p>
        </div>

        <div>
          {featuredProjects.map((project, i) => (
            <WorkRow key={project.slug} project={project} index={i} />
          ))}
          {showAll && rest.map((project, i) => <WorkRow key={project.slug} project={project} index={featuredProjects.length + i} />)}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="rounded-full bg-secondary px-6 py-3 text-[13px] font-medium text-foreground/70 transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {showAll ? 'Show less' : `View all ${projects.length} projects`}
          </button>
        </div>
      </div>
    </section>
  );
}
