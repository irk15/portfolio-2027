import { useState } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '@/data/profile';

const NAV = [
  { label: 'Work', href: '/#work' },
  { label: 'Lab', href: '/#lab' },
  { label: 'Services', href: '/#services' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-foreground/10 bg-background/60 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <Link
          to="/"
          className="font-mono text-sm font-medium tracking-tight text-foreground transition-colors hover:text-[var(--mood-accent)]"
          aria-label={`${profile.name} — home`}
          onClick={() => setOpen(false)}
        >
          RK<span style={{ color: 'var(--mood-accent)' }}>.</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-mono text-[12px] uppercase tracking-[0.14em] text-foreground/60 transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="mailto:rohit.socialenza@gmail.com"
            className="hidden rounded-full border border-foreground/15 px-4 py-1.5 font-mono text-[12px] uppercase tracking-[0.1em] text-foreground/80 transition-colors hover:border-[var(--mood-accent)] hover:text-[var(--mood-accent)] sm:inline-flex"
          >
            Say hello
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 text-foreground/80 md:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={`absolute left-0 top-0 block h-px w-4 bg-current transition-transform ${open ? 'translate-y-1.5 rotate-45' : ''}`}
              />
              <span className={`absolute left-0 top-1.5 block h-px w-4 bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span
                className={`absolute left-0 top-3 block h-px w-4 bg-current transition-transform ${open ? '-translate-y-1.5 -rotate-45' : ''}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-auto mt-2 flex max-w-7xl flex-col gap-1 rounded-3xl border border-foreground/10 bg-background/90 p-4 backdrop-blur-md md:hidden"
        >
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 font-mono text-sm uppercase tracking-[0.1em] text-foreground/70 hover:bg-foreground/5 hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
          <a
            href="mailto:rohit.socialenza@gmail.com"
            onClick={() => setOpen(false)}
            className="rounded-xl px-3 py-3 font-mono text-sm uppercase tracking-[0.1em]"
            style={{ color: 'var(--mood-accent)' }}
          >
            Say hello
          </a>
        </nav>
      )}
    </header>
  );
}
