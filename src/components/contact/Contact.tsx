import { useState } from 'react';
import { profile } from '@/data/profile';

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer id="contact" className="relative border-t border-foreground/10 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[12px] uppercase tracking-[0.3em] text-foreground/45">Say hello</p>
        <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
          Projects, collaborations, and questions about how something was built. Email me directly.
        </h2>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${profile.email}?subject=Portfolio%20enquiry`}
            className="rounded-full px-7 py-3.5 font-mono text-sm text-background transition-transform hover:-translate-y-0.5"
            style={{ background: 'var(--mood-accent)' }}
          >
            {profile.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="rounded-full border border-foreground/15 px-5 py-3.5 font-mono text-[12px] uppercase tracking-[0.1em] text-foreground/70 transition-colors hover:border-[var(--mood-accent)] hover:text-[var(--mood-accent)]"
          >
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        </div>

        <div className="mt-16 flex flex-col gap-8 border-t border-foreground/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Social" className="flex flex-wrap gap-6">
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[12px] uppercase tracking-[0.1em] text-foreground/55 hover:text-foreground"
              >
                {s.label} ↗
              </a>
            ))}
          </nav>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-foreground/35">
            Portfolio 2027 · Toronto · Design, motion, code
          </p>
        </div>
      </div>
    </footer>
  );
}
