import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsapSetup';
import { services } from '@/data/services';

export default function Services() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-service-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '[data-service-reveal]',
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 85%', once: true },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="services" ref={rootRef} className="relative px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">Services</p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
          One studio, the whole pipeline — sketch to shipped code.
        </h2>

        <div className="mt-14 divide-y divide-foreground/10 border-y border-foreground/10">
          {services.map((service, i) => (
            <div
              key={service.index}
              data-service-reveal
              onMouseEnter={() => setActiveIndex(i)}
              className="group grid cursor-default gap-4 py-7 transition-colors sm:grid-cols-[80px_1fr_auto] sm:items-center sm:py-8"
            >
              <span className="font-display text-lg font-extrabold transition-colors duration-300" style={{ color: activeIndex === i ? 'var(--primary)' : undefined }}>
                {service.index}
              </span>
              <div>
                <h3
                  className="font-display text-2xl font-extrabold tracking-tight transition-colors duration-300 sm:text-4xl"
                  style={{ color: activeIndex === i ? 'var(--primary)' : undefined }}
                >
                  {service.title}
                </h3>
                <p className="mt-2 max-w-xl text-sm text-foreground/60">{service.description}</p>
              </div>
              <div className="flex flex-wrap gap-2 sm:max-w-xs sm:justify-end">
                {service.tools.map((tool) => (
                  <span key={tool} className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground/50">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
