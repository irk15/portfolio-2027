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
      <div className="mx-auto flex max-w-5xl items-center justify-between rounded-full bg-card/90 px-3 py-2 shadow-md backdrop-blur-md sm:px-5">
        <Link
          to="/"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-base font-extrabold text-primary-foreground"
          aria-label={`${profile.name} — home`}
          onClick={() => setOpen(false)}
        >
          R
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <a key={item.label} href={item.href} className="text-[13px] font-medium text-foreground/65 transition-colors hover:text-foreground">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="mailto:rohit.socialenza@gmail.com"
            className="hidden rounded-full bg-secondary px-4 py-2 text-[13px] font-medium text-foreground/80 transition-colors hover:text-primary sm:inline-flex"
          >
            Say hello
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-foreground/80 md:hidden"
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 top-0 block h-px w-4 bg-current transition-transform ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
              <span className={`absolute left-0 top-1.5 block h-px w-4 bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 top-3 block h-px w-4 bg-current transition-transform ${open ? '-translate-y-1.5 -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-auto mt-2 flex max-w-5xl flex-col gap-1 rounded-3xl bg-card/95 p-4 shadow-md backdrop-blur-md md:hidden"
        >
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-sm font-medium text-foreground/70 hover:bg-secondary hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
          <a
            href="mailto:rohit.socialenza@gmail.com"
            onClick={() => setOpen(false)}
            className="rounded-xl px-3 py-3 text-sm font-medium text-primary"
          >
            Say hello
          </a>
        </nav>
      )}
    </header>
  );
}
