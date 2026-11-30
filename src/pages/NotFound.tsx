import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-foreground/50">404</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">This page doesn't exist.</h1>
      <Link to="/" className="text-sm font-medium text-primary underline">
        Back home
      </Link>
    </main>
  );
}
