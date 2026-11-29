import { testimonials } from '@/data/testimonials';

export default function Testimonials() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {testimonials.map((t) => (
        <figure key={t.name} className="rounded-xl border border-foreground/10 bg-foreground/[0.02] p-6">
          <blockquote className="text-sm leading-relaxed text-foreground/75">“{t.quote}”</blockquote>
          <figcaption className="mt-5 flex items-center gap-3">
            <img src={t.avatar} alt="" aria-hidden="true" className="h-10 w-10 rounded-full object-cover" loading="lazy" />
            <div>
              <a href={t.linkedin} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-foreground hover:underline">
                {t.name}
              </a>
              <p className="font-mono text-[11px] text-foreground/45">{t.role}</p>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
