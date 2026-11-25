import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import './CombinationDial.css';

export interface CombinationDialItem {
  id: string;
  index: string;
  title: string;
}

export interface CombinationDialProps {
  items: CombinationDialItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

const TICK_COUNT = 48;
const STEP_ANGLE = 90;

export const CombinationDial = ({
  items,
  activeIndex,
  onSelect,
}: CombinationDialProps) => {
  const rotorRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const currentAngleRef = useRef<number>(-activeIndex * STEP_ANGLE);
  const dragStartRef = useRef<{ y: number; x: number } | null>(null);
  const isFirstRenderRef = useRef(true);

  const count = items.length;

  useEffect(() => {
    const rotor = rotorRef.current;
    if (!rotor || !count) return;

    const targetAngle = -activeIndex * STEP_ANGLE;
    currentAngleRef.current = targetAngle;

    const mm = gsap.matchMedia();
    mm.add(
      {
        standard: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const isReduced = Boolean(context.conditions?.reduced);
        const animate = !isFirstRenderRef.current;
        const duration = !animate ? 0 : isReduced ? 0.16 : 0.56;
        const ease = isReduced ? 'power1.out' : 'back.out(1.12)';

        gsap.to(rotor, {
          rotation: targetAngle,
          duration,
          ease,
          overwrite: 'auto',
        });

        // Counter-rotate numeral buttons so digits stay upright as the dial turns
        labelRefs.current.forEach((btn) => {
          if (!btn) return;
          gsap.to(btn, {
            rotation: -targetAngle,
            duration,
            ease,
            overwrite: 'auto',
          });
        });
      }
    );

    isFirstRenderRef.current = false;
    return () => mm.revert();
  }, [activeIndex, count]);

  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const start = dragStartRef.current;
      dragStartRef.current = null;
      if (!start) return;

      const dy = e.clientY - start.y;
      if (Math.abs(dy) < 28) return;

      // Dragging down rotates clockwise (previous), dragging up rotates counter-clockwise (next)
      const next = dy < 0 ? Math.min(count - 1, activeIndex + 1) : Math.max(0, activeIndex - 1);
      if (next !== activeIndex) onSelect(next);
    },
    [activeIndex, count, onSelect]
  );

  // Outer machined tick marks (48 ticks, every 7.5deg)
  const ticks = Array.from({ length: TICK_COUNT }, (_, i) => {
    const angle = (i * 360) / TICK_COUNT;
    const isMajor = i % 12 === 0;
    const isMid = i % 3 === 0 && !isMajor;
    return { angle, isMajor, isMid };
  });

  // Position 4 numeral stations at 0deg (3 o'clock), 90deg (6 o'clock), 180deg (9 o'clock), 270deg (12 o'clock)
  const stationPositions = [
    { top: '50%', left: '83%' },
    { top: '83%', left: '50%' },
    { top: '50%', left: '17%' },
    { top: '17%', left: '50%' },
  ];

  return (
    <div
      className="combination-dial"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
      role="region"
      aria-label="Combination dial project selector"
    >
      {/* Half-bleed rotary housing on desktop */}
      <div className="combination-dial__housing">
        {/* Fixed Olive Detent Pointer at 3 o'clock */}
        <div className="combination-dial__pointer" aria-hidden="true">
          <span className="combination-dial__pointer-arrow" />
          <span className="combination-dial__pointer-line" />
        </div>

        {/* Rotating Rotor (SVG + 4 Upright Numeral Buttons) */}
        <div ref={rotorRef} className="combination-dial__rotor">
          <svg
            className="combination-dial__svg"
            viewBox="0 0 400 400"
            aria-hidden="true"
          >
            {/* Outer machined rim */}
            <circle
              cx="200"
              cy="200"
              r="192"
              fill="#E5E3DD"
              stroke="rgba(18, 21, 18, 0.28)"
              strokeWidth="1.5"
            />
            <circle
              cx="200"
              cy="200"
              r="182"
              fill="none"
              stroke="rgba(18, 21, 18, 0.14)"
              strokeWidth="1"
            />

            {/* Precision calibration ticks */}
            {ticks.map((tick, idx) => (
              <line
                key={idx}
                x1="200"
                y1={tick.isMajor ? '12' : tick.isMid ? '16' : '20'}
                x2="200"
                y2="27"
                stroke={tick.isMajor ? '#4A5844' : 'rgba(18, 21, 18, 0.35)'}
                strokeWidth={tick.isMajor ? '2' : '1'}
                transform={`rotate(${tick.angle} 200 200)`}
              />
            ))}

            {/* Inner dial plate */}
            <circle
              cx="200"
              cy="200"
              r="110"
              fill="#ECEBE8"
              stroke="rgba(18, 21, 18, 0.22)"
              strokeWidth="1.25"
            />
            <circle
              cx="200"
              cy="200"
              r="76"
              fill="none"
              stroke="rgba(18, 21, 18, 0.1)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />

            {/* Center hub */}
            <circle
              cx="200"
              cy="200"
              r="28"
              fill="#121512"
            />
            <circle
              cx="200"
              cy="200"
              r="8"
              fill="#4A5844"
            />
          </svg>

          {/* 4 Interactive Numeral Stations */}
          {items.slice(0, 4).map((item, idx) => {
            const pos = stationPositions[idx];
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                type="button"
                className={`combination-dial__station font-display${isActive ? ' is-active' : ''}`}
                style={{ top: pos.top, left: pos.left }}
                onClick={() => onSelect(idx)}
                aria-label={`Rotate dial to 0${idx + 1}: ${item.title}`}
                aria-pressed={isActive}
              >
                0{idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Mobile Detent Strip (<= 900px) */}
      <div className="combination-dial__mobile-strip" role="tablist" aria-label="Expedition dial selector">
        <span className="combination-dial__mobile-kicker font-mono">DIAL // LOCK</span>
        <div className="combination-dial__mobile-pills">
          {items.slice(0, 4).map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`combination-dial__mobile-btn font-mono${isActive ? ' is-active' : ''}`}
                onClick={() => onSelect(idx)}
                aria-label={`Select expedition 0${idx + 1}: ${item.title}`}
              >
                0{idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CombinationDial;
