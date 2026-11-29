import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-foreground/50">404</p>
      <h1 className="font-serif text-3xl">This page doesn't exist.</h1>
      <Link to="/" className="font-mono text-sm underline" style={{ color: 'var(--mood-accent)' }}>
        Back home
      </Link>
    </main>
  );
}
