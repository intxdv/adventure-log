import { useCallback, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import './EditorialStage.css';

export interface EditorialStageItem {
  image: string;
  alt: string;
  title?: string;
}

export interface EditorialStageProps {
  items: EditorialStageItem[];
  activeIndex: number;
  onChange: (index: number) => void;
  showControls?: boolean;
  className?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const EditorialStage = ({
  items,
  activeIndex,
  onChange,
  showControls = true,
  className = '',
}: EditorialStageProps) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrimRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const isFirstRenderRef = useRef(true);

  const count = items.length;
  const safeActive = clamp(activeIndex, 0, Math.max(0, count - 1));

  const goTo = useCallback(
    (nextIndex: number) => {
      if (!count) return;
      const clamped = clamp(nextIndex, 0, count - 1);
      if (clamped !== safeActive) {
        onChange(clamped);
      }
    },
    [count, onChange, safeActive]
  );

  // GPU-composited 2D deck choreography (transform + opacity only; zero preserve-3d or filter)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !count) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        standard: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const isReduced = Boolean(context.conditions?.reduced);
        const animate = !isFirstRenderRef.current;
        const duration = !animate ? 0 : isReduced ? 0.16 : 0.42;
        const ease = isReduced ? 'power1.out' : 'power3.out';

        const tl = gsap.timeline({
          defaults: { duration, ease, overwrite: 'auto' },
        });

        items.forEach((_, i) => {
          const card = cardRefs.current[i];
          const scrim = scrimRefs.current[i];
          if (!card) return;

          const d = i - safeActive;
          const isVisible = d >= 0 && d <= 2;

          let y = 0;
          let scale = 1;
          let opacity = 1;
          let zIndex = 40;
          let scrimOpacity = 0;

          if (d === 0) {
            y = 0;
            scale = 1;
            opacity = 1;
            zIndex = 40;
            scrimOpacity = 0;
          } else if (d > 0) {
            y = isReduced ? 0 : -10 * d;
            scale = isReduced ? 1 : Math.max(0.92, 1 - d * 0.035);
            opacity = isVisible ? 1 : 0;
            zIndex = 40 - d * 5;
            scrimOpacity = Math.min(0.62, d * 0.26);
          } else {
            // Passed cards exit cleanly downward without crossing active card plane
            y = isReduced ? 0 : 20;
            scale = isReduced ? 1 : 0.97;
            opacity = 0;
            zIndex = 10;
            scrimOpacity = 0.4;
          }

          card.style.zIndex = String(zIndex);
          card.style.pointerEvents = d >= 0 && d <= 2 ? 'auto' : 'none';

          if (d === 0 && animate && !isReduced) {
            tl.fromTo(
              card,
              {
                clipPath: 'inset(0% 0% 10% 0%)',
                scale: 1.035,
                y: 12,
                autoAlpha: 0.7,
              },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                scale: 1,
                y: 0,
                autoAlpha: 1,
                duration: 0.52,
                ease: 'expo.out',
                clearProps: 'clipPath',
              },
              0
            );
          } else {
            tl.to(
              card,
              {
                y,
                scale,
                autoAlpha: opacity,
              },
              0
            );
          }

          if (scrim) {
            tl.to(
              scrim,
              {
                opacity: scrimOpacity,
              },
              0
            );
          }
        });
      }
    );

    isFirstRenderRef.current = false;

    return () => {
      mm.revert();
    };
  }, [safeActive, count, items]);

  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (absX < 36 && absY < 36) return;

      if (absY >= absX) {
        goTo(dy < 0 ? safeActive + 1 : safeActive - 1);
      } else {
        goTo(dx < 0 ? safeActive + 1 : safeActive - 1);
      }
    },
    [goTo, safeActive]
  );

  const handlePointerCancel = useCallback(() => {
    swipeStartRef.current = null;
  }, []);

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(safeActive - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(safeActive + 1);
      }
    },
    [goTo, safeActive]
  );

  return (
    <div
      ref={rootRef}
      className={`editorial-stage ${className}`.trim()}
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured works visual stage"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
    >
      <div className="editorial-stage__deck">
        {items.map((item, i) => {
          const isCurrent = i === safeActive;
          return (
            <div
              key={item.image || i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`editorial-stage__card${isCurrent ? ' is-active' : ''}`}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${item.alt}`}
              aria-hidden={!isCurrent}
              onClick={() => {
                if (!isCurrent) goTo(i);
              }}
            >
              <img
                className="editorial-stage__img"
                src={item.image}
                alt={item.alt}
                width={1440}
                height={810}
                draggable={false}
                loading={i <= 1 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span
                className="editorial-stage__scrim"
                ref={(el) => {
                  scrimRefs.current[i] = el;
                }}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      {showControls && count > 1 && (
        <>
          <button
            type="button"
            className="editorial-stage__arrow editorial-stage__arrow--prev"
            aria-label="Previous project"
            disabled={safeActive === 0}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              goTo(safeActive - 1);
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="editorial-stage__arrow editorial-stage__arrow--next"
            aria-label="Next project"
            disabled={safeActive === count - 1}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              goTo(safeActive + 1);
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}
    </div>
  );
};

export default EditorialStage;
