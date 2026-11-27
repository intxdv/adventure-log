import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { initialWorks } from '../data/works';
import type { Expedition } from '../types';
import ScrollStack, { ScrollStackItem, type ScrollStackHandle } from './ui/ScrollStack';
import CombinationDial, { type CombinationDialHandle } from './ui/CombinationDial';
import { playUiTick } from '../utils/soundEngine';
import './Works.css';

// 4 Top Featured Works matching Robert Aperios editorial showcase
const FEATURED_EXPEDITIONS = initialWorks.filter((exp) => exp.featured).slice(0, 4);
const TOTAL_WORKS_COUNT = String(initialWorks.length).padStart(2, '0');

const VAULT_FILTERS: Array<{ id: 'all' | Expedition['category']; label: string }> = [
  { id: 'all', label: `ALL [${TOTAL_WORKS_COUNT}]` },
  { id: 'mobile', label: 'MOBILE' },
  { id: 'systems', label: 'SYSTEMS' },
  { id: 'ai-tools', label: 'AI' },
  { id: 'editorial', label: 'EDITORIAL' },
];

const DIAL_ITEMS = FEATURED_EXPEDITIONS.map((exp, idx) => ({
  id: exp.id,
  index: `0${idx + 1}`,
  title: exp.title,
}));

interface DialVaultPanelProps {
  onOpenDossier: (target: Expedition, fromArchive?: boolean) => void;
}

const DialVaultPanel = memo<DialVaultPanelProps>(({ onOpenDossier }) => {
  const [vaultFilter, setVaultFilter] = useState<'all' | Expedition['category']>('all');
  const [previewVaultId, setPreviewVaultId] = useState<string>(
    initialWorks[4]?.id ?? initialWorks[0]?.id ?? ''
  );
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);

  const filteredVaultWorks = useMemo(
    () => (vaultFilter === 'all' ? initialWorks : initialWorks.filter((w) => w.category === vaultFilter)),
    [vaultFilter]
  );

  const activeVaultPreview = useMemo(
    () => filteredVaultWorks.find((w) => w.id === previewVaultId) ?? filteredVaultWorks[0] ?? initialWorks[0],
    [filteredVaultWorks, previewVaultId]
  );

  const previewVaultRow = useCallback(
    (id: string) => {
      if (id === previewVaultId) return;
      void playUiTick('ledger');
      setPreviewVaultId(id);
    },
    [previewVaultId]
  );

  return (
    <div id="works-dial-vault" className="works-dial-vault">
      <div className="dial-vault-inner">
        <header className="dial-vault-header">
          <div className="dial-vault-title-group">
            <span className="dial-vault-kicker font-mono">[ 02.5 // VAULT · ALL {TOTAL_WORKS_COUNT} WORKS ]</span>
            <h2 className="dial-vault-headline font-display">Complete Expedition Index.</h2>
          </div>

          <div className="dial-vault-filters font-mono" role="group" aria-label="Filter expedition archive">
            {VAULT_FILTERS.map((filter) => {
              const isSelected = vaultFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  className={`dial-vault-filter-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => {
                    if (vaultFilter !== filter.id) {
                      void playUiTick('shutter');
                      setVaultFilter(filter.id);
                    }
                  }}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className="dial-vault-grid">
          <div className="dial-vault-ledger font-mono" role="list" aria-label="Complete project index">
            {filteredVaultWorks.map((exp) => {
              const isSelected = activeVaultPreview?.id === exp.id;
              const isMobileExpanded = expandedMobileId === exp.id;
              const rowNum = exp.indexNumber.replace('EXP. ', '').split('/')[0]?.trim() || '01';
              return (
                <div key={exp.id} className="dial-vault-row-item" role="listitem">
                  <button
                    type="button"
                    className={`dial-vault-row ${isSelected ? 'is-selected' : ''} ${isMobileExpanded ? 'is-mobile-expanded' : ''}`}
                    aria-expanded={isMobileExpanded}
                    onMouseEnter={() => previewVaultRow(exp.id)}
                    onFocus={() => previewVaultRow(exp.id)}
                    onClick={() => {
                      const isCompact = typeof window !== 'undefined' && window.matchMedia('(max-width: 960px)').matches;
                      if (isCompact) {
                        void playUiTick('ledger');
                        setPreviewVaultId(exp.id);
                        setExpandedMobileId((prev) => (prev === exp.id ? null : exp.id));
                        return;
                      }
                      onOpenDossier(exp, false);
                    }}
                  >
                    <span className="dial-vault-row-num">{rowNum}</span>
                    <span className="dial-vault-row-title font-display">{exp.title}</span>
                    <span className="dial-vault-row-cat">{exp.categoryLabel}</span>
                    <span className="dial-vault-row-year">{exp.year}</span>
                    <span className="dial-vault-row-arrow" aria-hidden="true">↗</span>
                    <span className={`dial-vault-row-chevron ${isMobileExpanded ? 'is-expanded' : ''}`} aria-hidden="true">▾</span>
                  </button>

                  <div className={`dial-vault-mobile-accordion ${isMobileExpanded ? 'is-expanded' : ''}`}>
                    <div className="dial-vault-mobile-accordion-inner">
                      <div className="dial-vault-mobile-preview">
                        <div className="dial-vault-mobile-preview-top">
                          {exp.image && (
                            <img
                              src={exp.image}
                              alt={`${exp.title} thumbnail`}
                              className="dial-vault-mobile-thumb"
                              loading="lazy"
                              decoding="async"
                            />
                          )}
                          <div className="dial-vault-mobile-info">
                            <span className="dial-vault-mobile-role">{exp.role}</span>
                            <p className="dial-vault-mobile-summary">
                              {exp.dossier?.englishSummary || exp.summary}
                            </p>
                          </div>
                        </div>
                        <div className="dial-vault-mobile-actions">
                          <button
                            type="button"
                            className="dial-vault-cta-primary"
                            onClick={() => onOpenDossier(exp, false)}
                          >
                            <span>OPEN DOSSIER</span>
                            <span aria-hidden="true">↗</span>
                          </button>
                          {exp.repoUrl && (
                            <a
                              href={exp.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="dial-vault-cta-secondary"
                            >
                              <span>SOURCE</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {activeVaultPreview && (
            <aside className="dial-vault-preview" aria-label="Selected project live preview">
              <div className="dial-vault-preview-chrome font-mono">
                <span>{activeVaultPreview.indexNumber}</span>
                <span>{activeVaultPreview.status.toUpperCase()} · {activeVaultPreview.period || activeVaultPreview.year}</span>
              </div>

              <div
                className="dial-vault-preview-media"
                onClick={() => onOpenDossier(activeVaultPreview, false)}
              >
                <img
                  src={activeVaultPreview.image}
                  alt={`${activeVaultPreview.title} preview poster`}
                  width={1440}
                  height={810}
                  loading="eager"
                  decoding="async"
                />
              </div>

              <div className="dial-vault-preview-meta">
                <div className="dial-vault-preview-heading">
                  <h3 className="dial-vault-preview-title font-display">{activeVaultPreview.title}</h3>
                  <span className="dial-vault-preview-role font-mono">{activeVaultPreview.role}</span>
                </div>

                <p className="dial-vault-preview-summary font-mono">
                  {activeVaultPreview.dossier?.englishSummary || activeVaultPreview.summary}
                </p>

                <div className="dial-vault-preview-actions font-mono">
                  <button
                    type="button"
                    className="dial-vault-cta-primary"
                    onClick={() => onOpenDossier(activeVaultPreview, false)}
                  >
                    <span>OPEN DOSSIER</span>
                    <span aria-hidden="true">↗</span>
                  </button>
                  {activeVaultPreview.repoUrl && (
                    <a
                      href={activeVaultPreview.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dial-vault-cta-secondary"
                    >
                      <span>SOURCE ↗</span>
                    </a>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
});

export const Works: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [activeDossier, setActiveDossier] = useState<Expedition | null>(null);
  const [isRepoModalOpen, setIsRepoModalOpen] = useState<boolean>(false);
  const [openedFromArchive, setOpenedFromArchive] = useState<boolean>(false);

  const openDossier = useCallback((target: Expedition, fromArchive = false) => {
    void playUiTick('shutter');
    setOpenedFromArchive(fromArchive);
    setActiveDossier(target);
  }, []);

  const detailsRef = useRef<HTMLDivElement | null>(null);
  const footerMetaRef = useRef<HTMLDivElement | null>(null);
  const isFirstDetailsRenderRef = useRef(true);
  const dialRef = useRef<CombinationDialHandle | null>(null);
  const stackRef = useRef<ScrollStackHandle | null>(null);
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null);
  const mobileSwipeRafRef = useRef<number | null>(null);
  const stageMainRef = useRef<HTMLDivElement | null>(null);
  const blueprintFrameRef = useRef<HTMLDivElement | null>(null);
  const leaderPathRef = useRef<SVGPathElement | null>(null);
  const leaderRingRef = useRef<SVGCircleElement | null>(null);
  const leaderDotRef = useRef<SVGCircleElement | null>(null);

  // Pre-decode project images while idle; on mobile/slow connections decode only active + adjacent
  useEffect(() => {
    let cancelled = false;
    const preDecodeImages = () => {
      if (cancelled) return;
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      const isSlowOrMobile =
        Boolean(conn?.saveData) ||
        conn?.effectiveType === 'slow-2g' ||
        conn?.effectiveType === '2g' ||
        window.matchMedia('(max-width: 960px)').matches;

      const targets = isSlowOrMobile ? FEATURED_EXPEDITIONS.slice(0, 2) : initialWorks;
      targets.forEach((exp) => {
        if (!exp.image) return;
        const img = new Image();
        img.src = exp.image;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };

    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(preDecodeImages, { timeout: 1500 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timer = window.setTimeout(preDecodeImages, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Unified navigation: clicking dial/poster scrolls the single main page timeline smoothly (desktop) or snaps carousel (mobile)
  const goToProject = useCallback((newIndex: number) => {
    if (newIndex < 0 || newIndex >= FEATURED_EXPEDITIONS.length) return;
    const isCompact = typeof window !== 'undefined' && window.matchMedia('(max-width: 960px)').matches;
    if (isCompact) {
      setActiveIndex(newIndex);
      const el = mobileCarouselRef.current;
      if (el) {
        el.scrollTo({ left: newIndex * el.clientWidth, behavior: 'smooth' });
      }
      return;
    }

    const stageWrapper = document.getElementById('hero-stage-wrapper');
    if (stageWrapper) {
      const maxScroll = stageWrapper.offsetHeight - window.innerHeight;
      const progressMap = [0.487, 0.546, 0.605, 0.664];
      const targetRatio = progressMap[newIndex] ?? (0.487 + newIndex * 0.059);
      const targetScroll = stageWrapper.offsetTop + maxScroll * targetRatio;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  }, []);

  const handleMobileCarouselScroll = useCallback(() => {
    if (mobileSwipeRafRef.current) cancelAnimationFrame(mobileSwipeRafRef.current);
    mobileSwipeRafRef.current = requestAnimationFrame(() => {
      const el = mobileCarouselRef.current;
      if (!el || el.clientWidth <= 0) return;
      const idx = Math.max(
        0,
        Math.min(FEATURED_EXPEDITIONS.length - 1, Math.round(el.scrollLeft / el.clientWidth))
      );
      setActiveIndex((prev) => {
        if (prev !== idx) {
          void playUiTick('ledger');
        }
        return idx;
      });
    });
  }, []);

  // Drive ScrollStack synchronously from unified page-scroll works progress
  useEffect(() => {
    const handleWorksProgress = (e: Event) => {
      const p = (e as CustomEvent<{ progress: number }>).detail?.progress;
      if (typeof p === 'number') {
        stackRef.current?.setProgress(p);
      }
    };

    window.addEventListener('adventure:works-progress', handleWorksProgress);
    return () => {
      window.removeEventListener('adventure:works-progress', handleWorksProgress);
    };
  }, []);

  // Lightweight GPU-composited micro-reveal on project swap (targets inner blocks so entrance wrapper never conflicts)
  useEffect(() => {
    if (isFirstDetailsRenderRef.current) {
      isFirstDetailsRenderRef.current = false;
      return;
    }
    const headerSwap = detailsRef.current?.querySelector<HTMLElement>('.swiss-left-project-info');
    const footerSwap = footerMetaRef.current?.querySelector<HTMLElement>('.swiss-stage-summary-col');
    const targets = [headerSwap, footerSwap].filter(Boolean) as HTMLElement[];
    if (!targets.length) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        standard: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const isReduced = Boolean(context.conditions?.reduced);
        gsap.fromTo(
          targets,
          { autoAlpha: 0.3, y: isReduced ? 0 : 6 },
          {
            autoAlpha: 1,
            y: 0,
            duration: isReduced ? 0.14 : 0.24,
            ease: 'power2.out',
            overwrite: 'auto',
          }
        );
      }
    );

    return () => mm.revert();
  }, [activeIndex]);

  // Dynamic Connected CAD Leader Line (Pawl Pivot -> Blueprint Frame Border)
  const updateLeaderLine = useCallback(() => {
    const stageEl = stageMainRef.current;
    const frameEl = blueprintFrameRef.current;
    const pathEl = leaderPathRef.current;
    const ringEl = leaderRingRef.current;
    const dotEl = leaderDotRef.current;
    if (!stageEl || !frameEl || !pathEl || !ringEl || !dotEl) return;

    if (window.innerWidth <= 900) {
      pathEl.setAttribute('d', '');
      return;
    }

    const anchorRect = dialRef.current?.getPawlAnchorRect();
    if (!anchorRect) {
      pathEl.setAttribute('d', '');
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const frameRect = frameEl.getBoundingClientRect();
    const stageColRect = frameEl.parentElement?.getBoundingClientRect() ?? frameRect;

    const x1 = anchorRect.left + anchorRect.width / 2 - stageRect.left;
    const y1 = anchorRect.top + anchorRect.height / 2 - stageRect.top;
    const x2 = stageColRect.left - stageRect.left;
    const clampedTargetY = Math.max(
      frameRect.top + 34,
      Math.min(frameRect.bottom - 34, anchorRect.top + anchorRect.height / 2)
    );
    const y2 = clampedTargetY - stageRect.top;

    if (x2 <= x1 + 8) {
      pathEl.setAttribute('d', '');
      return;
    }

    const midX = x1 + (x2 - x1) * 0.5;
    const d =
      Math.abs(y1 - y2) < 2
        ? `M ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)}`
        : `M ${x1.toFixed(1)},${y1.toFixed(1)} L ${midX.toFixed(1)},${y1.toFixed(1)} L ${midX.toFixed(1)},${y2.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)}`;

    pathEl.setAttribute('d', d);
    ringEl.setAttribute('cx', x2.toFixed(1));
    ringEl.setAttribute('cy', y2.toFixed(1));
    dotEl.setAttribute('cx', x2.toFixed(1));
    dotEl.setAttribute('cy', y2.toFixed(1));
  }, []);

  useEffect(() => {
    const syncLeader = () => requestAnimationFrame(updateLeaderLine);
    const rafId = requestAnimationFrame(updateLeaderLine);
    const timerId = setTimeout(updateLeaderLine, 600);
    window.addEventListener('resize', updateLeaderLine);
    window.addEventListener('adventure:works-leader-sync', syncLeader);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageMainRef.current) {
      observer = new ResizeObserver(syncLeader);
      observer.observe(stageMainRef.current);
      if (blueprintFrameRef.current) observer.observe(blueprintFrameRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', updateLeaderLine);
      window.removeEventListener('adventure:works-leader-sync', syncLeader);
      observer?.disconnect();
    };
  }, [activeIndex, updateLeaderLine]);

  // Modal keyboard accessibility (Escape, Tab focus-trap, focus restoration) & body scroll lock
  useEffect(() => {
    if (!activeDossier && !isRepoModalOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getTopDialog = () => {
      const dialogs = document.querySelectorAll<HTMLElement>('.dossier-modal-container');
      return dialogs[dialogs.length - 1] ?? null;
    };

    const focusFirst = requestAnimationFrame(() => {
      const dialog = getTopDialog();
      const closeBtn = dialog?.querySelector<HTMLElement>('.dossier-close-btn, .dossier-footer-close-btn');
      closeBtn?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeDossier) {
          setActiveDossier(null);
          setOpenedFromArchive(false);
        } else if (isRepoModalOpen) {
          setIsRepoModalOpen(false);
        }
        return;
      }

      if (e.key === 'Tab') {
        const dialog = getTopDialog();
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const preventBackgroundScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.dossier-modal-body, .grand-archive-body')) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', preventBackgroundScroll, { passive: false });
    window.addEventListener('touchmove', preventBackgroundScroll, { passive: false });

    return () => {
      cancelAnimationFrame(focusFirst);
      document.body.style.overflow = originalBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', preventBackgroundScroll);
      window.removeEventListener('touchmove', preventBackgroundScroll);
      previouslyFocused?.focus?.();
    };
  }, [activeDossier, isRepoModalOpen]);

  const currentExpedition = FEATURED_EXPEDITIONS[activeIndex] || FEATURED_EXPEDITIONS[0];

  return (
    <section
      id="works"
      className="expeditions-perspective-stage"
      aria-label="Works: Swiss Editorial Showcase"
    >
      {/* 0. Expanding White/Neutral Canvas (Base for Section 3) */}
      <div id="expeditions-white-canvas" className="expeditions-white-canvas" aria-hidden="true" />

      {/* 0a. Precision Drafting Cutting-Mat Square Grid Background */}
      <div id="works-cutting-mat" className="works-cutting-mat" aria-hidden="true" />

      {/* 0b. Step 1 -> 3 Entrance Wordmark (Solid Fade-In -> Diagonal Hatch Dissolve Out) */}
      <div id="works-entrance-wordmark" className="works-entrance-wordmark" aria-hidden="true">
        <svg
          className="works-entrance-svg"
          viewBox="0 0 920 220"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <pattern
              id="works-hatch-pattern"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="10"
                stroke="rgba(24, 26, 24, 0.24)"
                strokeWidth="2"
              />
            </pattern>
          </defs>
          <text
            id="works-wordmark-hatch"
            className="works-wordmark-text font-display"
            x="460"
            y="114"
            textAnchor="middle"
            dominantBaseline="central"
            fill="url(#works-hatch-pattern)"
            stroke="rgba(24, 26, 24, 0.18)"
            strokeWidth="1.4"
          >
            WORKS
          </text>
          <text
            id="works-wordmark-solid"
            className="works-wordmark-text font-display"
            x="460"
            y="114"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#181A18"
          >
            WORKS
          </text>
        </svg>
      </div>

      {/* 1. Swiss Editorial Stage Container */}
      <div id="expeditions-swiss-container" className="expeditions-swiss-container">
        {/* Technical Registration Crosshairs (+) */}
        <span className="swiss-crosshair ch-tl" aria-hidden="true">+</span>
        <span className="swiss-crosshair ch-tc" aria-hidden="true">+</span>
        <span className="swiss-crosshair ch-tr" aria-hidden="true">+</span>
        <span className="swiss-crosshair ch-bl" aria-hidden="true">+</span>
        <span className="swiss-crosshair ch-bc" aria-hidden="true">+</span>
        <span className="swiss-crosshair ch-br" aria-hidden="true">+</span>

        {/* Two-Zone Sketch Layout: Giant CAD Dial (Left) | Project Title + ScrollStack Posters + Details (Right) */}
        <div ref={stageMainRef} className="swiss-grid">
          {/* Dynamic Connected CAD Leader Line Overlay */}
          <svg id="leader-overlay" className="cad-leader-overlay" aria-hidden="true">
            <path
              ref={leaderPathRef}
              d=""
              fill="none"
              stroke="#181A18"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.72"
            />
            <circle ref={leaderRingRef} cx="-20" cy="-20" r="4.5" fill="#ECEBE8" stroke="#181A18" strokeWidth="1.15" />
            <circle ref={leaderDotRef} cx="-20" cy="-20" r="2.1" fill="#4A5844" />
          </svg>

          {/* ZONE 1: Giant Half-Bleed CAD Rotary Dial */}
          <div className="swiss-col-dial">
            <CombinationDial
              ref={dialRef}
              items={DIAL_ITEMS}
              activeIndex={activeIndex}
              onSelect={(idx) => goToProject(idx)}
            />
          </div>

          {/* ZONE 2: Right Stage (Top: Project Name | Middle: ScrollStack Posters | Bottom: Keterangan & Actions) */}
          <div className="swiss-col-stage">
            {/* TOP: Project Name & Metadata */}
            <header ref={detailsRef} className="swiss-stage-top-meta">
              <div className="swiss-left-project-info font-mono">
                <h2 className="swiss-project-title font-display">
                  {currentExpedition.title}
                </h2>
                <div className="swiss-project-cat">
                  {currentExpedition.categoryLabel.toUpperCase()} — {currentExpedition.role.toUpperCase()}
                </div>
              </div>

              <div className="swiss-stage-heading-badge font-mono">
                <span className="swiss-rail-kicker">SELECTED WORKS</span>
                <span className="swiss-stage-counter">0{activeIndex + 1} / 0{FEATURED_EXPEDITIONS.length}</span>
              </div>
            </header>

            {/* MIDDLE: ScrollStack Posters */}
            <div ref={blueprintFrameRef} className="works-poster-stack-shell">
              <ScrollStack
                ref={stackRef}
                className="works-scroll-stack"
                itemDistance={48}
                itemStackDistance={14}
                stackPosition="center"
                itemScale={0.04}
                baseScale={0.86}
                dimAmount={0.18}
                blurAmount={0}
                holdDistance={90}
                controlled={true}
                onActiveIndexChange={(idx) => {
                  setActiveIndex(idx);
                }}
              >
                {FEATURED_EXPEDITIONS.map((exp, idx) => (
                  <ScrollStackItem
                    key={exp.id}
                    itemClassName="works-poster-card"
                    onClick={() => goToProject(idx)}
                  >
                    <div className="works-poster-chrome font-mono">
                      <span>FIG.0{idx + 1} // {exp.id.toUpperCase()}</span>
                      <span>{exp.year} · {exp.title.toUpperCase()}</span>
                    </div>
                    <div className="works-poster-media">
                      <img
                        src={exp.image}
                        alt={`${exp.title} showcase poster`}
                        width={1440}
                        height={810}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                    <div className="works-poster-chrome works-poster-chrome--bottom font-mono">
                      <span>SCALE 1:24</span>
                      <span>SCROLL OR CLICK POSTER ↕</span>
                    </div>
                  </ScrollStackItem>
                ))}
              </ScrollStack>

              {/* Mobile Horizontal Touch-Swipe Carousel (<= 960px) */}
              <div
                ref={mobileCarouselRef}
                className="works-mobile-carousel"
                onScroll={handleMobileCarouselScroll}
                role="region"
                aria-label="Featured works carousel"
              >
                {FEATURED_EXPEDITIONS.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className="works-mobile-slide"
                    onClick={() => openDossier(exp, false)}
                  >
                    <div className="works-poster-chrome font-mono">
                      <span>FIG.0{idx + 1} // {exp.id.toUpperCase()}</span>
                      <span>{exp.year} · {exp.title.toUpperCase()}</span>
                    </div>
                    <div className="works-poster-media">
                      <img
                        src={exp.image}
                        alt={`${exp.title} showcase poster`}
                        width={1440}
                        height={810}
                        loading={idx < 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                    <div className="works-poster-chrome works-poster-chrome--bottom font-mono">
                      <span>SCALE 1:24</span>
                      <span>SWIPE OR TAP DOSSIER ↔</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* BOTTOM: Keterangan Lain & Actions */}
            <footer ref={footerMetaRef} className="swiss-stage-bottom-meta">
              <div className="swiss-stage-summary-col font-mono">
                <p className="swiss-editorial-summary">
                  {currentExpedition.dossier?.englishSummary || currentExpedition.summary}
                </p>
                <div className="swiss-stack-pills">
                  {currentExpedition.stack.slice(0, 5).map((tech) => (
                    <span key={tech} className="swiss-tech-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="swiss-left-bottom">
                <button
                  type="button"
                  className="swiss-dossier-btn font-mono"
                  onClick={() => openDossier(currentExpedition, false)}
                  title={`Open technical dossier for ${currentExpedition.title}`}
                >
                  <span>VIEW DOSSIER</span>
                  <span className="btn-arrow" aria-hidden="true">↗</span>
                </button>

                {currentExpedition.repoUrl && (
                  <a
                    href={currentExpedition.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="swiss-source-link font-mono"
                    title={`View ${currentExpedition.title} source on GitHub`}
                  >
                    <span>SOURCE ↗</span>
                  </a>
                )}

                <button
                  type="button"
                  className="swiss-all-projects-btn font-mono"
                  onClick={() => {
                    void playUiTick('shutter');
                    setIsRepoModalOpen(true);
                  }}
                  title={`Explore complete repository archive of all ${TOTAL_WORKS_COUNT} projects`}
                >
                  <span>ALL PROJECTS [{TOTAL_WORKS_COUNT}]</span>
                  <span className="btn-arrow" aria-hidden="true">↗</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      </div>

      {/* Dial Spin-Warp Expanding Center Void & Darkroom All-Projects Vault */}
      <div id="works-dial-vault-void" className="works-dial-vault-void" aria-hidden="true" />

      <DialVaultPanel onOpenDossier={openDossier} />

      {/* Full 7-Expedition Repository Index Modal */}
      {isRepoModalOpen && (
        <CompleteArchiveModal
          expeditions={initialWorks}
          onSelectDossier={(target) => openDossier(target, true)}
          onClose={() => {
            void playUiTick('shutter');
            setIsRepoModalOpen(false);
            setActiveDossier(null);
            setOpenedFromArchive(false);
          }}
        />
      )}

      {/* Detailed Architectural Dossier Modal (Esc to close) */}
      {activeDossier && (
        <ExpeditionDossierModal
          expedition={activeDossier}
          isFromArchive={openedFromArchive}
          onClose={() => {
            void playUiTick('shutter');
            setActiveDossier(null);
            setOpenedFromArchive(false);
          }}
        />
      )}
    </section>
  );
};

// Tactile Field Dossier Pop-Up Modal (Apple Developer Academy Portfolio Specification)
interface ExpeditionDossierModalProps {
  expedition: Expedition;
  isFromArchive?: boolean;
  onClose: () => void;
}

const ExpeditionDossierModal: React.FC<ExpeditionDossierModalProps> = ({
  expedition,
  isFromArchive = false,
  onClose,
}) => {
  return createPortal(
    <div
      className={`dossier-modal-backdrop ${isFromArchive ? 'is-stacked' : ''}`}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
    >
      <div className="dossier-modal-container hairline-box">
        {/* Modal Top Bar */}
        <div className="dossier-modal-top font-mono">
          <div className="dossier-modal-header-meta">
            <span className="dossier-index-badge">{expedition.indexNumber}</span>
            <span className="dossier-meta-sep">//</span>
            <span className="dossier-meta-tag">{expedition.categoryLabel}</span>
          </div>
          <button
            onClick={onClose}
            className="dossier-close-btn font-mono"
            aria-label={isFromArchive ? "Close project detail and return to archive" : "Close dossier modal"}
            title={isFromArchive ? "Return to archive (Esc)" : "Close dossier (Esc)"}
          >
            <span className="dossier-close-text">CLOSE [ESC]</span>
            <span className="dossier-close-icon" aria-hidden="true">✕</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="dossier-modal-body">
          {/* Visual Showcase Banner - Full Bleed Top, Left, and Right */}
          {expedition.image && (
            <div className="dossier-visual-banner">
              <img
                src={expedition.image}
                alt={`${expedition.title} visual showcase`}
                className="dossier-visual-banner-img"
                loading="lazy"
                decoding="async"
              />
            </div>
          )}

          <div className="dossier-modal-content">
            <div className="dossier-title-block">
              <h3 id="dossier-modal-title" className="dossier-title font-display">
                {expedition.title}
              </h3>
              <p className="dossier-tagline">“{expedition.tagline}”</p>
            </div>

            {/* Classification & Ownership Matrix */}
            <div className="dossier-meta-grid font-mono">
              <div className="dossier-meta-cell">
                <span className="dossier-label">PROJECT NATURE</span>
                <span className="dossier-nature-badge">{expedition.dossier.nature.toUpperCase()}</span>
              </div>

              <div className="dossier-meta-cell">
                <span className="dossier-label">TEAM STRUCTURE</span>
                <span
                  className={`dossier-team-badge ${
                    expedition.dossier.isGroupProject ? 'is-group' : 'is-individual'
                  }`}
                >
                  {expedition.dossier.isGroupProject ? 'GROUP PROJECT' : 'INDIVIDUAL PROJECT'}
                </span>
              </div>

              <div className="dossier-meta-cell">
                <span className="dossier-label">ROLE IN PROJECT</span>
                <span className="dossier-role-value">
                  {expedition.dossier.groupRole || expedition.role}
                </span>
              </div>

              <div className="dossier-meta-cell">
                <span className="dossier-label">TIMELINE</span>
                <span className="dossier-timeline-value">
                  {expedition.period || expedition.year}
                </span>
              </div>
            </div>

            {/* Section 1: Executive Summary */}
            <div className="dossier-section">
              <h4 className="dossier-section-title font-mono">
                <span className="dossier-sec-num">[01]</span> PROJECT SUMMARY
              </h4>
              <p className="dossier-narrative-summary font-serif">
                {expedition.dossier.englishSummary}
              </p>
            </div>

            {/* Section 2: Demonstrated Impact & Value Delivered */}
            <div className="dossier-section">
              <h4 className="dossier-section-title font-mono">
                <span className="dossier-sec-num">[02]</span> KEY IMPACT & VALUE DELIVERED
              </h4>
              <ul className="dossier-bullet-list">
                {expedition.dossier.impact.map((item, idx) => (
                  <li key={idx} className="dossier-bullet-item">
                    <span className="dossier-bullet-marker font-mono" aria-hidden="true">◆</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 3: Lessons Learned & Architectural Mastery */}
            <div className="dossier-section">
              <h4 className="dossier-section-title font-mono">
                <span className="dossier-sec-num">[03]</span> LESSONS LEARNED & ARCHITECTURAL INSIGHTS
              </h4>
              <ul className="dossier-bullet-list">
                {expedition.dossier.learnings.map((item, idx) => (
                  <li key={idx} className="dossier-bullet-item">
                    <span className="dossier-bullet-marker font-mono" aria-hidden="true">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section 4: System Stack & Telemetry */}
            <div className="dossier-section">
              <h4 className="dossier-section-title font-mono">
                <span className="dossier-sec-num">[04]</span> TECHNICAL ARSENAL & TELEMETRY
              </h4>
              <div className="dossier-stack-tags font-mono">
                {expedition.stack.map((tech) => (
                  <span key={tech} className="dossier-stack-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="dossier-modal-footer font-mono">
          <div className="dossier-footer-links centered">
            {expedition.repoUrl && (
              <a
                href={expedition.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dossier-action-btn primary"
                title={`Open GitHub repository for ${expedition.title}`}
              >
                <svg
                  className="dossier-github-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>OPEN REPOSITORY</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {expedition.link && expedition.link !== expedition.repoUrl && (
              <a
                href={expedition.link}
                target="_blank"
                rel="noopener noreferrer"
                className="dossier-action-btn secondary"
              >
                <span>LIVE DEMO</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <button
              type="button"
              className="dossier-action-btn secondary dossier-footer-close-btn"
              onClick={onClose}
              aria-label={isFromArchive ? "Close project detail and return to archive" : "Close dossier modal"}
            >
              <span>CLOSE</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Complete 7-Log Archive Drawer Modal
interface CompleteArchiveModalProps {
  expeditions: Expedition[];
  onSelectDossier: (exp: Expedition) => void;
  onClose: () => void;
}

const CompleteArchiveModal: React.FC<CompleteArchiveModalProps> = ({
  expeditions,
  onSelectDossier,
  onClose,
}) => {
  return createPortal(
    <div
      className="dossier-modal-backdrop"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
    >
      <div className="dossier-modal-container archive-modal-wide hairline-box">
        <div className="dossier-modal-top font-mono">
          <div className="dossier-modal-header-meta">
            <span className="dossier-index-badge">ARCHIVE // {TOTAL_WORKS_COUNT} ENTRIES</span>
            <span className="dossier-meta-sep">//</span>
            <span className="dossier-meta-tag">COMPLETE EXPEDITION REPOSITORY</span>
          </div>
          <button
            onClick={onClose}
            className="dossier-close-btn font-mono"
            aria-label="Close archive modal"
          >
            <span className="dossier-close-text">CLOSE [ESC]</span>
            <span className="dossier-close-icon" aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="dossier-modal-body">
          <div className="dossier-modal-content">
            <div className="dossier-title-block">
              <h3 id="archive-modal-title" className="dossier-title font-display">
                Field Repository & Expeditions.
              </h3>
              <p className="dossier-tagline">“Complete catalog of software engineering archives.”</p>
            </div>

            <div className="archive-cards-list font-mono">
              {expeditions.map((exp) => (
                <div
                  key={exp.id}
                  className="archive-row-card cursor-target"
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectDossier(exp)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectDossier(exp);
                    }
                  }}
                  aria-label={`Open dossier for ${exp.title}`}
                >
                  <div className="archive-row-left">
                    <span className="archive-row-idx">{exp.indexNumber}</span>
                    <span className="archive-row-title font-display">{exp.title}</span>
                    <span className="archive-row-cat font-mono">{exp.categoryLabel}</span>
                  </div>
                  <div className="archive-row-right">
                    <span className="archive-row-btn font-mono" aria-hidden="true">
                      DOSSIER ↗
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions (Mobile Only) */}
        <div className="dossier-modal-footer font-mono mobile-only">
          <div className="dossier-footer-links centered">
            <button
              type="button"
              className="dossier-action-btn secondary dossier-footer-close-btn"
              onClick={onClose}
              aria-label="Close archive modal"
            >
              <span>CLOSE</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
