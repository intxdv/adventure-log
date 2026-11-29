import React, { Suspense, lazy } from 'react';
import { useMotionEngine } from './hooks/useMotionEngine';
import { Preloader } from './components/Preloader';
import { TacticalNav } from './components/TacticalNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Profile } from './components/Profile';
import { Works } from './components/Works';
import { Skills } from './components/Skills';
import { Logbook } from './components/Logbook';
import { Footer } from './components/Footer';
import TargetCursor from './components/TargetCursor';
import { installAudioUnlock } from './utils/soundEngine';

// Lazy-load Three.js 3D Compass to keep main entry chunk lightweight
const HeroCompass3D = lazy(() =>
  import('./components/HeroCompass3D').then((m) => ({ default: m.HeroCompass3D }))
);

const AdminLogbook = lazy(() =>
  import('./pages/AdminLogbook').then((m) => ({ default: m.AdminLogbook }))
);

const PortfolioExperience: React.FC = () => {
  const [isAppLoaded, setIsAppLoaded] = React.useState(false);
  const shouldSkip3D = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return Boolean(conn?.saveData);
  }, []);
  useMotionEngine(isAppLoaded);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', backgroundColor: 'var(--color-canvas)' }}>
      {/* Tactile Paper Noise Overlay */}
      <div className="paper-grain-overlay" aria-hidden="true" />

      {/* Preloader Screen */}
      <Preloader onComplete={() => setIsAppLoaded(true)} />

      {/* Tactical Right-Rail & Mobile Floating Navigation */}
      <TacticalNav />

      {/* Main Structural Content */}
      <Header />
      <main id="main-content">
        <div id="hero-stage-wrapper" className="hero-stage-wrapper">
          <Hero isAppLoaded={isAppLoaded} />
          <Profile />
          <Works />
          {!shouldSkip3D && (
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <HeroCompass3D isVisible={isAppLoaded} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>
        <Skills />
        <Logbook />
      </main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  React.useEffect(() => {
    installAudioUnlock();
  }, []);

  const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/wanderer');
  const isTouchOnly = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    const isCoarseOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(pointer: fine)').matches;
    const isMobileUA = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
      navigator.userAgent.toLowerCase()
    );
    return isCoarseOnly || (isMobileUA && window.innerWidth <= 768);
  }, []);

  const cursorLayer = isTouchOnly ? null : (
    <TargetCursor
      spinDuration={2}
      hideDefaultCursor={true}
      parallaxOn={true}
      targetSelector=".cursor-target, [data-hover-reveal], [aria-haspopup], [aria-expanded], a, button"
      excludeSelector="#top-notch-header, #top-notch-header *, .notch-header-container, .notch-header-container *, .notch-dock-body, .notch-dock-body *, .notch-brand-anchor, .notch-brand-anchor *, .ag-panel, .ag-panel *, .accordion-gallery, .accordion-gallery *, .arsenal-gallery-wrapper, .arsenal-gallery-wrapper *, .sb-rail, .no-cursor-target, .no-cursor-target *"
    />
  );

  if (isAdminRoute) {
    return (
      <>
        {cursorLayer}
        <Suspense fallback={null}>
          <AdminLogbook />
        </Suspense>
      </>
    );
  }

  return (
    <>
      {cursorLayer}
      <PortfolioExperience />
    </>
  );
};

export default App;
