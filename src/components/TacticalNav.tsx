import React, { useEffect, useState, useCallback, useRef } from 'react';
import { subscribeSfxActivity, toggleSfxMuted, useSfxMuted } from '../utils/soundEngine';
import './TacticalNav.css';

export interface NavSection {
  id: string;
  index: string;
  label: string;
  alt: string;
}

const DEFAULT_SECTIONS: NavSection[] = [
  { id: 'hero', index: '00', label: 'INTRO', alt: '00' },
  { id: 'profile', index: '01', label: 'PROFILE', alt: '01' },
  { id: 'works', index: '02', label: 'WORKS', alt: '02' },
  { id: 'skills', index: '03', label: 'SKILLS', alt: '03' },
  { id: 'logbook', index: '04', label: 'VISITOR LOG', alt: '04' },
  { id: 'footer', index: '05', label: 'CONTACT', alt: '05' },
];

const MOBILE_LABELS: Record<string, string> = {
  hero: 'INTRO',
  profile: 'PROFILE',
  works: 'WORKS',
  skills: 'SKILLS',
  logbook: 'VISITOR LOG',
  footer: 'CONTACT',
};

const SfxWaveIcon: React.FC = () => (
  <svg className="sfx-wave-svg" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true">
    <rect className="sfx-wave-bar b1" x="1" y="5" width="2" height="4" rx="1" />
    <rect className="sfx-wave-bar b2" x="5" y="3" width="2" height="8" rx="1" />
    <rect className="sfx-wave-bar b3" x="9" y="1" width="2" height="12" rx="1" />
    <rect className="sfx-wave-bar b4" x="13" y="3" width="2" height="8" rx="1" />
    <rect className="sfx-wave-bar b5" x="17" y="5" width="2" height="4" rx="1" />
  </svg>
);

export const TacticalNav: React.FC<{ sections?: NavSection[] }> = ({ sections = DEFAULT_SECTIONS }) => {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || 'hero');
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);
  const [scrollPct, setScrollPct] = useState<number>(0);
  const [altimeter, setAltimeter] = useState<number>(280);
  const [navFloatIdx, setNavFloatIdx] = useState<number>(0);
  const [pipCoords, setPipCoords] = useState<number[]>([22, 86, 150, 214, 278, 342]);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const isSfxMuted = useSfxMuted();

  const spineRef = useRef<HTMLDivElement>(null);
  const desktopSfxRef = useRef<HTMLButtonElement>(null);
  const mobileSfxRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = subscribeSfxActivity(() => {
      desktopSfxRef.current?.classList.add('is-sounding');
      mobileSfxRef.current?.classList.add('is-sounding');
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        desktopSfxRef.current?.classList.remove('is-sounding');
        mobileSfxRef.current?.classList.remove('is-sounding');
      }, 260);
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const measurePips = useCallback(() => {
    if (!spineRef.current) return;
    const spineRect = spineRef.current.getBoundingClientRect();
    const pipBoxes = spineRef.current.querySelectorAll('.tactical-nav-pip-box');
    if (pipBoxes.length >= sections.length) {
      const coords = Array.from(pipBoxes).map((box) => {
        const rect = box.getBoundingClientRect();
        return rect.top + rect.height / 2 - spineRect.top;
      });
      setPipCoords(coords);
    }
  }, [sections.length]);

  useEffect(() => {
    measurePips();
    const timer = setTimeout(measurePips, 150);

    const handleScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const scrollY = window.scrollY || window.pageYOffset;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollY / docHeight) * 100))) : 0;
        setScrollPct(pct);

        // Dynamic altimeter mapping (from 280m to 3142m peak)
        const currentAlt = Math.round(280 + (pct / 100) * (3142 - 280));
        setAltimeter(currentAlt);

        const isCompact = window.matchMedia('(max-width: 960px)').matches;
        const stageWrapper = document.getElementById('hero-stage-wrapper');

        if (isCompact) {
          const probeY = window.innerHeight * 0.42;
          let currentId = sections[0]?.id || 'hero';
          for (const sec of sections) {
            const el = document.getElementById(sec.id);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            if (rect.top <= probeY) {
              currentId = sec.id;
            }
          }
          setActiveId(currentId);
          const vaultEl = document.getElementById('works-dial-vault');
          const inVault = vaultEl
            ? vaultEl.getBoundingClientRect().top <= probeY && vaultEl.getBoundingClientRect().bottom >= probeY
            : false;
          setIsDarkTheme(currentId === 'profile' || inVault);
          return;
        }

        // Continuous float progress across the 5 sections (0.0 -> 4.0)
        let floatProgress = 0;

        if (stageWrapper) {
          const stageTop = stageWrapper.offsetTop;
          const stageHeight = stageWrapper.offsetHeight;
          const maxScroll = stageHeight - window.innerHeight;

          if (scrollY < stageTop + maxScroll) {
            const stageProgress = maxScroll > 0 ? Math.max(0, scrollY - stageTop) / maxScroll : 0;

            if (stageProgress <= 0.138) {
              // 0 (Hero) -> 1 (About)
              floatProgress = Math.min(1.0, stageProgress / 0.138);
            } else if (stageProgress <= 0.327) {
              // 1 (About) -> 2 (WORKS solid entrance)
              floatProgress = 1.0 + Math.min(1.0, (stageProgress - 0.138) / 0.189);
            } else if (stageProgress <= 0.905) {
              // Resting in WORKS entrance + 4 mockups + Dial Vault
              floatProgress = 2.0;
            } else {
              // 2 (Dial Vault) -> 3 (Arsenal)
              floatProgress = 2.0 + Math.min(1.0, (stageProgress - 0.905) / 0.095);
            }

            setIsDarkTheme(
              (stageProgress >= 0.05 && stageProgress < 0.265) ||
                (stageProgress >= 0.77 && stageProgress < 0.92)
            );
          } else {
            setIsDarkTheme(false);
            // Past stageWrapper: 3 (Skills) -> 4 (Logbook) -> 5 (Footer)
            const logbookElem = document.getElementById('logbook');
            const footerElem = document.getElementById('footer');
            const arsenalStart = stageTop + maxScroll;
            const logbookTop = logbookElem ? logbookElem.offsetTop : arsenalStart + 600;
            const footerTop = footerElem ? footerElem.offsetTop : docHeight;

            if (scrollY < logbookTop) {
              const dist = Math.max(1, logbookTop - arsenalStart);
              floatProgress = 3.0 + Math.min(1.0, (scrollY - arsenalStart) / dist);
            } else {
              const dist = Math.max(1, Math.min(docHeight, footerTop) - logbookTop);
              floatProgress = 4.0 + Math.min(1.0, (scrollY - logbookTop) / dist);
            }
          }
        } else {
          floatProgress = docHeight > 0 ? (scrollY / docHeight) * 5.0 : 0;
        }

        const clampedFloat = Math.max(0, Math.min(5.0, floatProgress));
        setNavFloatIdx(clampedFloat);

        // Determine activeId based on rounded threshold for labels & dark theme
        if (clampedFloat < 0.5) {
          setActiveId('hero');
        } else if (clampedFloat < 1.5) {
          setActiveId('profile');
        } else if (clampedFloat < 2.5) {
          setActiveId('works');
        } else if (clampedFloat < 3.5) {
          setActiveId('skills');
        } else if (clampedFloat < 4.5) {
          setActiveId('logbook');
        } else {
          setActiveId('footer');
        }
      });
    };

    const onResize = () => {
      measurePips();
      handleScroll();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', onResize);
    handleScroll();

    return () => {
      clearTimeout(timer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [sections, measurePips]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen]);

  const handleNavClick = (id: string) => {
    const isCompact = window.matchMedia('(max-width: 960px)').matches;
    const stageWrapper = document.getElementById('hero-stage-wrapper');

    if (!isCompact && stageWrapper) {
      const stageTop = stageWrapper.offsetTop;
      const maxScroll = stageWrapper.offsetHeight - window.innerHeight;

      if (id === 'hero') {
        window.scrollTo({ top: stageTop, behavior: 'smooth' });
        return;
      }
      if (id === 'profile') {
        // Scroll to Profile resting/reading zone (progress 0.138)
        window.scrollTo({ top: stageTop + maxScroll * 0.138, behavior: 'smooth' });
        return;
      }
      if (id === 'works') {
        // Scroll to Works entrance wordmark (progress 0.327)
        window.scrollTo({ top: stageTop + maxScroll * 0.327, behavior: 'smooth' });
        return;
      }
      if (id === 'skills') {
        const targetScroll = stageTop + maxScroll;
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        return;
      }
    }

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentSection = sections.find((s) => s.id === activeId) || sections[0];

  // Dynamic coordinates for living spine line
  const currentSegIdx = Math.min(sections.length - 2, Math.floor(navFloatIdx));
  const segFraction = navFloatIdx - currentSegIdx;

  let currentSpineY = pipCoords[0] ?? 22;
  if (pipCoords.length >= sections.length) {
    if (navFloatIdx >= sections.length - 1) {
      currentSpineY = pipCoords[sections.length - 1];
    } else {
      const startY = pipCoords[currentSegIdx];
      const endY = pipCoords[currentSegIdx + 1];
      currentSpineY = startY + segFraction * (endY - startY);
    }
  }

  const activeSegmentStartY = pipCoords[currentSegIdx] ?? currentSpineY;
  const isTransitioning = segFraction > 0.03 && segFraction < 0.97;

  return (
    <>
      {/* Desktop Vertical Rail */}
      <nav className={`tactical-nav-rail ${isDarkTheme || activeId === 'profile' ? 'theme-dark' : ''}`} aria-label="Expedition Sections">
        {/* Reading Progress Telemetry Header */}
        <div className="tactical-nav-altimeter">
          <span className="alt-label">PROGRESS</span>
          <span className="alt-val">[{scrollPct}%]</span>
          <button
            ref={desktopSfxRef}
            type="button"
            className={`tactical-sfx-toggle cursor-target ${isSfxMuted ? 'is-muted' : ''}`}
            onClick={() => toggleSfxMuted()}
            aria-pressed={!isSfxMuted}
            aria-label={isSfxMuted ? 'Enable sound effects' : 'Mute sound effects'}
            title={isSfxMuted ? 'Audio OFF (Click to enable)' : 'Audio ON (Click to mute)'}
          >
            <SfxWaveIcon />
          </button>
        </div>

        {/* Nav Items on the Vertical Ruler */}
        <div className="tactical-nav-spine" ref={spineRef}>
          {/* Living Dynamic Spine Line */}
          <svg className="tactical-spine-svg" aria-hidden="true">
            {/* 1. Subtle Inactive Guide Line from first to last pip */}
            {pipCoords.length >= 2 && (
              <line
                x1="12"
                y1={pipCoords[0]}
                x2="12"
                y2={pipCoords[pipCoords.length - 1]}
                className="tactical-spine-track"
              />
            )}

            {/* 2. Explored Path: Solid Active Line */}
            {pipCoords.length >= 2 && currentSpineY > pipCoords[0] && (
              <line
                x1="12"
                y1={pipCoords[0]}
                x2="12"
                y2={currentSpineY}
                className="tactical-spine-active-line"
              />
            )}

            {/* 3. Living Active Energy Beam (Between current and next dot) */}
            {pipCoords.length >= 2 && isTransitioning && (
              <>
                <line
                  x1="12"
                  y1={activeSegmentStartY}
                  x2="12"
                  y2={currentSpineY}
                  className="tactical-spine-living-beam"
                />
                <circle
                  cx="12"
                  cy={currentSpineY}
                  r="2.5"
                  className="tactical-spine-beacon"
                />
              </>
            )}
          </svg>

          {sections.map((sec, idx) => {
            const isActive = activeId === sec.id;
            const isApproaching = isTransitioning && currentSegIdx + 1 === idx;

            return (
              <button
                key={sec.id}
                onClick={() => handleNavClick(sec.id)}
                className={`tactical-nav-item cursor-target ${isActive ? 'active' : ''} ${isApproaching ? 'approaching' : ''}`}
                data-hover-reveal="section-reveal"
                data-cursor-label={`GOTO ${sec.index}`}
                aria-label={`Jump to ${sec.label}`}
                aria-current={isActive ? 'true' : undefined}
              >
                {/* Hover Reveal Card (Positioned absolute to the left, isolated from layout flow) */}
                <div className="tactical-nav-reveal">
                  <span className="nav-idx">[{sec.index}]</span>
                  <span className="nav-title">{sec.label}</span>
                </div>

                {/* Pip Marker Container on Ruler */}
                <div className="tactical-nav-pip-box">
                  <div className="tactical-nav-pip" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Coordinates / Telemetry footer */}
        <div className="tactical-nav-footer">
          SYS.GPS 07.47S // 110.22E
        </div>
      </nav>

      {/* Mobile Floating Compact Action Bar & Section Drawer (<= 960px) */}
      <nav
        className={`tactical-nav-mobile font-mono ${isDarkTheme || activeId === 'profile' ? 'theme-dark' : ''}`}
        aria-label="Mobile Section Navigation"
      >
        <div
          className={`mobile-nav-drawer-backdrop ${isDrawerOpen ? 'is-open' : ''}`}
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        />
        <div
          className={`mobile-nav-drawer ${isDrawerOpen ? 'is-open' : ''}`}
          role="dialog"
          aria-label="Jump to Section"
          aria-hidden={!isDrawerOpen}
        >
          {sections.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                tabIndex={isDrawerOpen ? 0 : -1}
                onClick={() => {
                  setIsDrawerOpen(false);
                  handleNavClick(sec.id);
                }}
                className={`mobile-drawer-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="mobile-drawer-idx">[{sec.index}]</span>
                <span className="mobile-drawer-label">{MOBILE_LABELS[sec.id] || sec.label}</span>
                {isActive && <span className="mobile-drawer-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="mobile-nav-bar">
          <button
            type="button"
            className="mobile-bar-top-btn"
            onClick={() => {
              setIsDrawerOpen(false);
              handleNavClick('hero');
            }}
            aria-label="Back to top"
            title="Back to top"
          >
            ↑
          </button>

          <button
            type="button"
            className="mobile-bar-trigger"
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            aria-expanded={isDrawerOpen}
            aria-label={`Current section ${MOBILE_LABELS[currentSection.id] || currentSection.label}. Open section menu`}
          >
            <span className="mobile-alt-val">+{altimeter}M</span>
            <span className="mobile-sec-sep" aria-hidden="true">·</span>
            <span className="mobile-sec-name">
              {currentSection.index} {MOBILE_LABELS[currentSection.id] || currentSection.label}
            </span>
            <span className="mobile-bar-caret" aria-hidden="true">
              {isDrawerOpen ? '▴' : '▾'}
            </span>
          </button>

          <button
            ref={mobileSfxRef}
            type="button"
            className={`mobile-sfx-toggle ${isSfxMuted ? 'is-muted' : ''}`}
            onClick={() => toggleSfxMuted()}
            aria-pressed={!isSfxMuted}
            aria-label={isSfxMuted ? 'Enable sound effects' : 'Mute sound effects'}
          >
            <SfxWaveIcon />
          </button>
        </div>
      </nav>
    </>
  );
};
