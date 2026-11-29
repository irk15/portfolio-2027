import { Link } from 'react-router-dom';
import { useRef } from 'react';
import gsap from 'gsap';
import type { Project } from '@/data/projects';

export default function WorkRow({ project, index }: { project: Project; index: number }) {
  const imgRef = useRef<HTMLDivElement>(null);

  const onEnter = () => {
    if (!imgRef.current) return;
    gsap.to(imgRef.current, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
  };
  const onLeave = () => {
    if (!imgRef.current) return;
    gsap.to(imgRef.current, { autoAlpha: 0, scale: 1.04, duration: 0.4, ease: 'power3.out' });
  };

  return (
    <Link
      to={`/work/${project.slug}`}
      data-reveal
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="group relative flex flex-col gap-4 border-b border-foreground/10 py-7 sm:flex-row sm:items-center sm:justify-between sm:py-8"
    >
      <div className="flex items-baseline gap-5 sm:w-1/2">
        <span className="font-mono text-xs text-foreground/35">{String(index + 1).padStart(2, '0')}</span>
        <div>
          <h3 className="font-serif text-2xl transition-colors duration-300 group-hover:text-[var(--mood-accent)] sm:text-3xl">
            {project.title.split('—')[0].trim()}
          </h3>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground/40">
            {project.category} · {project.year}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 sm:w-1/3">
        {project.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full border border-foreground/10 px-2.5 py-1 font-mono text-[10px] text-foreground/50">
            {tag}
          </span>
        ))}
      </div>

      <span
        aria-hidden="true"
        className="hidden shrink-0 items-center justify-center rounded-full border border-foreground/15 font-mono text-[11px] uppercase tracking-[0.1em] text-foreground/60 transition-colors duration-300 group-hover:border-[var(--mood-accent)] group-hover:text-[var(--mood-accent)] sm:flex sm:h-11 sm:w-32"
      >
        View case →
      </span>

      <div
        ref={imgRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 hidden w-64 -translate-y-1/2 translate-x-4 scale-105 overflow-hidden rounded-lg opacity-0 shadow-2xl sm:block lg:right-36"
        style={{ aspectRatio: '4 / 3' }}
      >
        <img src={project.cover} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>
    </Link>
  );
}
