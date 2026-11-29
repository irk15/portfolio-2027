import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '@/components/hero/Hero';
import SelectedWork from '@/components/work/SelectedWork';
import Lab from '@/components/lab/Lab';
import Services from '@/components/services/Services';
import About from '@/components/about/About';
import Contact from '@/components/contact/Contact';

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  }, [hash]);

  return (
    <main id="main-content">
      <Hero />
      <SelectedWork />
      <Lab />
      <Services />
      <About />
      <Contact />
    </main>
  );
}
