import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsapSetup';
import { profile } from '@/data/profile';
import portrait from '@/assets/profile/portrait.jpg';
import Testimonials from './Testimonials';

export default function About() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-about-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '[data-about-reveal]',
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: 'power2.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 82%', once: true },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={rootRef} className="relative bg-secondary/60 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div data-about-reveal>
            <div className="overflow-hidden rounded-3xl shadow-sm">
              <img src={portrait} alt={`Portrait of ${profile.name}`} className="aspect-[4/5] w-full object-cover" loading="lazy" />
            </div>
            <div className="mt-4 flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.1em] text-foreground/45">
              <span>{profile.name}</span>
              <span className="text-primary">{profile.experienceYears}</span>
            </div>
          </div>

          <div>
            <p data-about-reveal className="text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">
              About
            </p>
            <h2 data-about-reveal className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
              Designer who compiles with code.
            </h2>

            {profile.story.map((p) => (
              <p key={p} data-about-reveal className="mt-5 max-w-2xl text-base leading-relaxed text-foreground/70">
                {p}
              </p>
            ))}

            <div data-about-reveal className="mt-8">
              <a
                href={`${import.meta.env.BASE_URL}Rohit_Kumar_Resume.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-[13px] font-medium text-foreground/75 shadow-sm transition-colors hover:text-primary"
              >
                Download résumé (PDF) ↗
              </a>
            </div>

            <div data-about-reveal className="mt-6 flex flex-wrap gap-2">
              {profile.tools.map((tool) => (
                <span key={tool} className="rounded-full bg-card px-3 py-1 text-[11px] font-medium text-foreground/55">
                  {tool}
                </span>
              ))}
            </div>

            <ol data-about-reveal className="mt-10 space-y-4 border-t border-foreground/10 pt-8">
              {profile.timeline.map((item) => (
                <li key={`${item.year}-${item.role}`} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="shrink-0 text-xs font-medium text-foreground/40 sm:w-28">{item.year}</span>
                  <span className="text-sm text-foreground/80">
                    {item.role} <span className="text-foreground/45">— {item.org}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div data-about-reveal className="mt-20">
          <p className="mb-6 text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">What people say</p>
          <Testimonials />
        </div>
      </div>
    </section>
  );
}
