import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { testimonials } from '@/data/testimonials';

gsap.registerPlugin(ScrollTrigger);

const FAQS = [
  {
    q: 'What kind of projects do you take on?',
    a: 'Brand identity & packaging, high-converting websites (React, TypeScript, Webflow, Shopify), motion & AI-assisted video ads, and interactive 3D / WebXR experiences.',
  },
  {
    q: 'How long does a typical project take?',
    a: 'A focused landing page or brand sprint takes 2–3 weeks. Full brand systems, custom 3D web experiences, or multi-page sites typically run 4–8 weeks.',
  },
  {
    q: 'Do you work with clients outside Toronto?',
    a: 'Yes—while I am based in Toronto, Canada, I collaborate with founders, studios, and teams across North America, Europe, and India.',
  },
  {
    q: 'Can you handle both design and production code?',
    a: 'Yes. That is the whole point: I design the visual system, animate the interactions with GSAP/Three.js, and ship the production code end to end.',
  },
  {
    q: 'How do we get started?',
    a: `Send a quick note to ${profile.email} with your timeline and what you are building. I will reply within 24 hours with next steps.`,
  },
];

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const aboutTextRef = useRef<HTMLParagraphElement>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const featuredProjects = projects.slice(0, 6);
  const stripProjects = projects.slice(0, 8);
  const manifestoWords = profile.story[0].split(' ');

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      // Word-by-word scrubbed reveal in About
      if (aboutTextRef.current) {
        const words = aboutTextRef.current.querySelectorAll('[data-word]');
        gsap.fromTo(
          words,
          { color: '#e5c6ba' },
          {
            color: '#000000',
            stagger: 0.05,
            scrollTrigger: {
              trigger: aboutTextRef.current,
              start: 'top 80%',
              end: 'bottom 45%',
              scrub: true,
            },
          }
        );
      }

      // Project cards clip/fade reveal
      gsap.fromTo(
        '[data-work-card]',
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#work',
            start: 'top 75%',
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-[#faf7f2] text-black selection:bg-[#ff5400] selection:text-white">
      {/* Floating Pill Nav */}
      <header className="fixed inset-x-0 top-0 z-50 mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-8">
        <div className="flex items-center gap-2">
          <a
            href="#work"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold tracking-tight text-black shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Work
          </a>
          <a
            href="#about"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold tracking-tight text-black shadow-sm transition-transform hover:-translate-y-0.5"
          >
            About
          </a>
        </div>

        <a
          href="#top"
          className="font-display text-lg font-black tracking-tighter text-[#ff5400] sm:text-xl"
        >
          ROHIT 27
        </a>

        <div className="flex items-center gap-3">
          <span className="hidden text-[11px] font-medium text-black/60 md:inline">
            Mon–Fri 10:00 – 17:00 EST
          </span>
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-black py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5"
          >
            Let&apos;s Talk
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff5400] text-white transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
      </header>

      {/* 1. HERO (Blush Pink #f9e2e1) */}
      <section
        id="top"
        className="relative flex min-h-[95svh] flex-col justify-between overflow-hidden bg-[#f9e2e1] pt-28"
      >
        {/* Subtle looping orange curves */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 1440 800"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-80 220 C 220 40, 420 420, 720 200 C 1020 -20, 1220 380, 1520 180"
            stroke="#ff5400"
            strokeWidth="3"
          />
          <path
            d="M-80 580 C 260 400, 520 720, 860 500 C 1140 320, 1300 620, 1520 460"
            stroke="#ff5400"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-4 text-center sm:px-8">
          <div className="relative inline-block">
            <h1
              className="font-display font-black uppercase tracking-tighter text-[#ff5400]"
              style={{ fontSize: 'clamp(3.2rem, 11vw, 8.5rem)', lineHeight: 0.88 }}
            >
              LOOKING
              <br />
              SUSPICIOUSLY
              <br />
              GOOD
            </h1>

            {/* Tilted black pill badges */}
            <span className="absolute -left-4 top-2 -rotate-6 rounded-full bg-black px-3.5 py-1 text-[11px] font-semibold text-white shadow-md sm:-left-10 sm:text-xs">
              Independent studio
            </span>
            <span className="absolute -right-2 top-1/3 rotate-6 rounded-full bg-black px-3.5 py-1 text-[11px] font-semibold text-white shadow-md sm:-right-12 sm:text-xs">
              {profile.experienceYears} experience
            </span>
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 -rotate-2 rounded-full bg-black px-3.5 py-1 text-[11px] font-semibold text-white shadow-md sm:text-xs">
              No funny business
            </span>
          </div>

          <p className="mt-10 max-w-md text-sm font-medium text-black/75 sm:text-base">
            {profile.name} — {profile.title} in {profile.location}.
          </p>
        </div>

        {/* Curved orange marquee ribbon transitioning to cream */}
        <div className="relative z-10 mt-12 w-full overflow-hidden bg-[#ff5400] py-3.5 text-white">
          <div className="flex w-max animate-[marquee_22s_linear_infinite] gap-8 whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.18em]">
            <span>BRAND IDENTITY • WEB &amp; UX • MOTION &amp; AI VIDEO • REAL-TIME 3D • TORONTO, CANADA •</span>
            <span>BRAND IDENTITY • WEB &amp; UX • MOTION &amp; AI VIDEO • REAL-TIME 3D • TORONTO, CANADA •</span>
          </div>
        </div>
      </section>

      {/* 2. ABOUT MANIFESTO */}
      <section id="about" className="mx-auto max-w-5xl px-4 py-24 text-center sm:px-8 sm:py-32">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5400]">
          A BIT ABOUT ME
        </p>
        <p
          ref={aboutTextRef}
          className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight sm:text-4xl md:text-5xl"
        >
          {manifestoWords.map((word, idx) => (
            <span key={idx} data-word className="inline-block">
              {word}&nbsp;
            </span>
          ))}
        </p>
      </section>

      {/* 3. SHOWCASE SLIDER STRIP */}
      <section className="overflow-hidden py-6">
        <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-5 px-4">
          {[...stripProjects, ...stripProjects].map((item, idx) => (
            <Link
              key={`${item.slug}-${idx}`}
              to={`/work/${item.slug}`}
              className="group relative h-56 w-72 shrink-0 overflow-hidden rounded-3xl bg-black/5 sm:h-64 sm:w-80"
            >
              <img
                src={item.cover}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 4. SELECTED WORKS (2-Column Grid) */}
      <section id="work" className="mx-auto max-w-6xl px-4 py-24 sm:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5400]">
              PORTFOLIO
            </p>
            <h2 className="mt-2 font-display text-5xl font-black uppercase tracking-tighter text-black sm:text-7xl">
              SELECTED WORKS
            </h2>
          </div>
          <span className="rounded-full border border-black/15 bg-white px-4 py-1.5 text-xs font-semibold text-black/70">
            {projects.length} projects shipped
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {featuredProjects.map((project) => (
            <Link
              key={project.slug}
              to={`/work/${project.slug}`}
              data-work-card
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-black/10 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#ff5400]/50 hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-[#f9e2e1]">
                <img
                  src={project.cover}
                  alt={project.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              <div className="mt-4 flex items-center justify-between px-2 pb-1">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#ff5400]">
                    {project.category} · {project.year}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-black uppercase tracking-tight text-black">
                    {project.title}
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff5400] text-white transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-center rounded-[2rem] bg-[#f9e2e1] px-6 py-12 text-center">
          <h3 className="font-display text-3xl font-black uppercase tracking-tight text-black sm:text-5xl">
            WE COULD KEEP GOING,
            <br />
            AND THERE&apos;S MORE IN THE ARCHIVE.
          </h3>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <span className="-rotate-2 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white">
              40+ live builds on GitHub
            </span>
            <span className="rotate-2 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white">
              Design + Code
            </span>
          </div>
        </div>
      </section>

      {/* 5. SERVICES ("THIS IS OUR THING") */}
      <section id="services" className="mx-auto max-w-5xl px-4 py-20 sm:px-8">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5400]">
            CAPABILITIES
          </p>
          <h2 className="mt-2 font-display text-5xl font-black uppercase tracking-tighter text-black sm:text-7xl">
            THIS IS MY THING
          </h2>
        </div>

        <div className="mt-14 space-y-8">
          {profile.disciplines.map((item, idx) => (
            <div
              key={item.area}
              className={`flex flex-col gap-3 rounded-[2rem] border border-black/10 bg-white p-7 shadow-sm sm:flex-row sm:items-center sm:justify-between ${
                idx % 2 === 1 ? 'sm:ml-12' : 'sm:mr-12'
              }`}
            >
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff5400]">
                  0{idx + 1}
                </span>
                <h3 className="mt-1 font-display text-2xl font-black uppercase tracking-tight text-black sm:text-3xl">
                  {item.area}
                </h3>
              </div>
              <p className="max-w-sm rounded-full border border-black/15 bg-[#faf7f2] px-4 py-2 text-xs font-medium text-black/75 sm:text-sm">
                {item.scope}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS ("APPARENTLY, THEY LIKE US") */}
      <section id="words" className="mx-auto max-w-6xl px-4 py-20 sm:px-8">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5400]">
            WORDS
          </p>
          <h2 className="mt-2 font-display text-5xl font-black uppercase tracking-tighter text-black sm:text-7xl">
            APPARENTLY, THEY LIKE ME
          </h2>
        </div>

        <div className="rounded-[2.5rem] bg-[#ff5400] p-6 sm:p-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {testimonials.map((t, idx) => (
              <div
                key={t.name}
                className={`flex flex-col justify-between rounded-3xl bg-white p-6 shadow-lg transition-transform hover:rotate-0 ${
                  idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                }`}
              >
                <p className="text-sm font-medium leading-relaxed text-black/85 sm:text-base">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-4">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover"
                    loading="lazy"
                  />
                  <div>
                    <p className="text-sm font-bold text-black">{t.name}</p>
                    <p className="text-xs text-black/60">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ ("THINGS YOU MIGHT ASK") */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-24 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5400]">
              FAQ
            </p>
            <h2 className="mt-2 font-display text-5xl font-black uppercase tracking-tighter text-black sm:text-6xl">
              THINGS YOU MIGHT ASK
            </h2>
            <p className="mt-4 max-w-sm text-sm text-black/65">
              Quick answers on scope, timelines, and how we can ship your next brand, site, or 3D build.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className={`flex w-full items-center justify-between rounded-2xl rounded-bl-sm border px-5 py-4 text-left text-sm font-bold transition-colors sm:text-base ${
                      isOpen
                        ? 'border-[#ff5400] bg-white text-black'
                        : 'border-transparent bg-[#f0ebe3] text-black/80 hover:bg-[#e8e1d5]'
                    }`}
                  >
                    <span>{item.q}</span>
                    <span className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ff5400] text-xs font-black text-white">
                      27
                    </span>
                  </button>
                  {isOpen && (
                    <div className="ml-6 rounded-2xl rounded-tl-sm bg-white px-5 py-4 text-sm leading-relaxed text-black/75 shadow-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FULL-BLEED ORANGE FOOTER */}
      <footer id="contact" className="relative overflow-hidden bg-[#ff5400] px-4 pt-20 pb-8 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-12 border-b border-white/25 pb-16 md:grid-cols-12">
            <div className="md:col-span-6">
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-6xl">
                Okay, that&apos;s enough website.
              </h2>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  Let&apos;s Talk
                  <ArrowUpRight className="h-4 w-4 text-[#ff5400]" />
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-sm font-semibold underline decoration-white/50 underline-offset-4 hover:decoration-white"
                >
                  {profile.email}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 md:col-span-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Menu</p>
                <ul className="mt-4 space-y-2 text-sm font-semibold">
                  <li><a href="#work" className="hover:underline">Work</a></li>
                  <li><a href="#about" className="hover:underline">About</a></li>
                  <li><a href="#services" className="hover:underline">Services</a></li>
                  <li><a href="#faq" className="hover:underline">FAQ</a></li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Socials</p>
                <ul className="mt-4 space-y-2 text-sm font-semibold">
                  {profile.socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs font-medium text-white/80 sm:flex-row sm:items-center">
            <span>Handmade by humans. Well, digitally.</span>
            <span>{profile.location} · © {new Date().getFullYear()} {profile.name}</span>
          </div>

          <p
            className="mt-10 select-none text-center font-display font-black uppercase tracking-tighter text-[#faf7f2]"
            style={{ fontSize: 'clamp(4rem, 18vw, 14rem)', lineHeight: 0.8 }}
          >
            ROHIT 27
          </p>
        </div>
      </footer>
    </div>
  );
}
