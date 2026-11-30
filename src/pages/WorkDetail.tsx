import { useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { gsap } from '@/lib/gsapSetup';
import { getProject, projects } from '@/data/projects';
import NotFound from './NotFound';

export default function WorkDetail() {
  const { slug } = useParams();
  const project = slug ? getProject(slug) : undefined;
  const rootRef = useRef<HTMLDivElement>(null);

  const index = project ? projects.findIndex((p) => p.slug === project.slug) : -1;
  const next = project ? projects[(index + 1) % projects.length] : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('[data-case-reveal]', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '[data-case-reveal]',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.1 },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [slug]);

  if (!project) return <NotFound />;

  return (
    <main id="main-content" ref={rootRef} className="min-h-screen pb-24">
      <div className="px-4 pt-28 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <Link to="/#work" data-case-reveal className="text-[13px] font-medium text-foreground/50 hover:text-primary">
            ← Back to work
          </Link>

          <p data-case-reveal className="mt-10 text-[12px] font-semibold uppercase tracking-[0.15em] text-primary">
            {project.category} · {project.year} · {project.role}
          </p>
          <h1 data-case-reveal className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
            {project.title}
          </h1>
          <p data-case-reveal className="mt-6 max-w-2xl text-lg text-foreground/65">{project.summary}</p>
        </div>
      </div>

      <div data-case-reveal className="mx-auto mt-14 max-w-6xl px-4 sm:px-8">
        <img src={project.cover} alt={project.coverAlt} className="aspect-[16/10] w-full rounded-2xl object-cover shadow-md" loading="eager" />
      </div>

      <div className="mx-auto mt-16 max-w-5xl px-4 sm:px-8">
        <div data-case-reveal className="grid gap-10 rounded-3xl bg-card p-8 shadow-sm sm:grid-cols-3 sm:p-10">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">Problem</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{project.problem}</p>
          </div>
          <div className="sm:border-x sm:border-foreground/10 sm:px-10">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">Process</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{project.process}</p>
          </div>
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/40">Outcome</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">{project.outcome}</p>
          </div>
        </div>

        {project.metrics && (
          <div data-case-reveal className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {project.metrics.map((m) => (
              <div key={m} className="rounded-2xl bg-secondary p-5">
                <p className="text-sm font-medium leading-snug text-foreground/80">{m}</p>
              </div>
            ))}
          </div>
        )}

        {project.gallery && (
          <div data-case-reveal className="mt-16 grid gap-6 sm:grid-cols-2">
            {project.gallery.map((g) => (
              <figure key={g.src}>
                <img src={g.src} alt={g.alt} loading="lazy" className="w-full rounded-2xl shadow-sm" />
                {g.caption && <figcaption className="mt-2 text-xs text-foreground/50">{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        <div data-case-reveal className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-foreground/10 pt-8">
          <div className="flex flex-wrap gap-2">
            {project.tools.map((tool) => (
              <span key={tool} className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-foreground/55">
                {tool}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-5">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary underline underline-offset-4">
                {project.liveLabel ?? 'View live'} ↗
              </a>
            )}
            {project.secondaryUrl && (
              <a href={project.secondaryUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-foreground/60 underline underline-offset-4">
                {project.secondaryLabel ?? 'View source'} ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {next && (
        <Link to={`/work/${next.slug}`} data-case-reveal className="group mx-auto mt-20 flex max-w-5xl flex-col gap-3 px-4 sm:px-8">
          <span className="text-[12px] font-semibold uppercase tracking-[0.15em] text-foreground/40">Next project</span>
          <span className="font-display text-3xl font-extrabold tracking-tight transition-colors group-hover:text-primary sm:text-6xl">
            {next.title.split('—')[0].trim()} →
          </span>
        </Link>
      )}
    </main>
  );
}
