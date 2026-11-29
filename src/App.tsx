import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DayNightProvider } from '@/context/DayNightContext';
import SmoothScroll from '@/components/layout/SmoothScroll';
import CustomCursor from '@/components/layout/CustomCursor';
import Header from '@/components/layout/Header';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';

const WorkDetail = lazy(() => import('@/pages/WorkDetail'));

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DayNightProvider>
        <SmoothScroll>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-foreground focus:ring-2 focus:ring-[var(--mood-accent)]"
          >
            Skip to content
          </a>
          <CustomCursor />
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/work/:slug"
              element={
                <Suspense fallback={null}>
                  <WorkDetail />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SmoothScroll>
      </DayNightProvider>
    </BrowserRouter>
  );
}
