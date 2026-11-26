import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import './CombinationDial.css';

export interface CombinationDialItem {
  id: string;
  index: string;
  title: string;
}

export interface CombinationDialHandle {
  getPawlAnchorRect: () => DOMRect | null;
}

export interface CombinationDialProps {
  items: CombinationDialItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

const ITEM_STEP_DEG = 32;

export const CombinationDial = forwardRef<CombinationDialHandle, CombinationDialProps>(
  ({ items, activeIndex, onSelect }, ref) => {
    const rotorRef = useRef<SVGGElement | null>(null);
    const pawlRef = useRef<SVGGElement | null>(null);
    const pawlAnchorRef = useRef<SVGCircleElement | null>(null);
    const angleTextRef = useRef<SVGTextElement | null>(null);
    const detentTextRef = useRef<SVGTextElement | null>(null);
    const quickRotateRef = useRef<((value: number) => void) | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const noiseBufferRef = useRef<AudioBuffer | null>(null);
    const dragStartRef = useRef<{ y: number; active: boolean } | null>(null);
    const prevIndexRef = useRef<number>(activeIndex);
    const isFirstRenderRef = useRef(true);
    const lastNotchRef = useRef<number>(0);
    const lastWarpToothRef = useRef<number>(-1);
    const vaultLockFiredRef = useRef<boolean>(false);
    const lastDegRef = useRef<number>(activeIndex * ITEM_STEP_DEG);
    const engagedStationRef = useRef<number>(activeIndex);
    const lastAudioAtRef = useRef<number>(0);

    const count = items.length;
    const totalSweepDeg = Math.max(0, (count - 1) * ITEM_STEP_DEG);
    const currentDeg = activeIndex * ITEM_STEP_DEG;
    const pct = count > 1 ? Math.round((activeIndex / (count - 1)) * 100) : 0;

    useImperativeHandle(ref, () => ({
      getPawlAnchorRect: () => pawlAnchorRef.current?.getBoundingClientRect() ?? null,
    }));

    const getOrCreateAudioCtx = useCallback((): AudioContext | null => {
      if (audioCtxRef.current) return audioCtxRef.current;
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtxRef.current = new Ctx();
      return audioCtxRef.current;
    }, []);

    // Pre-unlock Web Audio on first pointer/touch/key gesture so subsequent scroll detents play crisply
    useEffect(() => {
      const unlockAudio = () => {
        try {
          const ctx = getOrCreateAudioCtx();
          if (!ctx) return;
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
        } catch {
          // Ignore audio init errors
        }
      };

      window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
      window.addEventListener('click', unlockAudio, { capture: true, passive: true });
      window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
      window.addEventListener('keydown', unlockAudio, { capture: true, passive: true });
      return () => {
        window.removeEventListener('pointerdown', unlockAudio, { capture: true });
        window.removeEventListener('click', unlockAudio, { capture: true });
        window.removeEventListener('touchstart', unlockAudio, { capture: true });
        window.removeEventListener('keydown', unlockAudio, { capture: true });
      };
    }, [getOrCreateAudioCtx]);

    const getNoiseBuffer = useCallback((ctx: AudioContext): AudioBuffer => {
      if (noiseBufferRef.current && noiseBufferRef.current.sampleRate === ctx.sampleRate) {
        return noiseBufferRef.current;
      }
      const len = Math.max(256, Math.floor(ctx.sampleRate * 0.035));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
      return buffer;
    }, []);

    const playDetentClick = useCallback(
      async (kind: 'notch' | 'station' | 'ratchet' | 'vault-lock' = 'station', intensity = 0) => {
        try {
          const nowMs = performance.now();
          if (kind === 'notch' && nowMs - lastAudioAtRef.current < 28) return;
          if (kind === 'ratchet' && nowMs - lastAudioAtRef.current < 18) return;

          const ctx = getOrCreateAudioCtx();
          if (!ctx) return;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          // Skip if browser policy still blocks playback (scroll-only without prior gesture)
          if (ctx.state !== 'running') return;

          lastAudioAtRef.current = nowMs;
          const now = ctx.currentTime;
          const jitter = 0.94 + Math.random() * 0.12;
          const clampedIntensity = Math.min(1, Math.max(0, intensity));
          const noiseBuf = getNoiseBuffer(ctx);

          // Layer 1: Dry acoustic pawl-on-brass impulse burst (filtered noise, zero synth blip)
          const mainNoise = ctx.createBufferSource();
          mainNoise.buffer = noiseBuf;
          const mainFilter = ctx.createBiquadFilter();
          mainFilter.type = 'bandpass';

          const freq =
            kind === 'station'
              ? 1850
              : kind === 'vault-lock'
                ? 1250
                : kind === 'ratchet'
                  ? 2100 + clampedIntensity * 1400
                  : 2900;
          const qVal = kind === 'station' ? 2.2 : kind === 'vault-lock' ? 1.9 : 2.4;
          const mainPeak =
            kind === 'station'
              ? 0.55
              : kind === 'vault-lock'
                ? 0.58
                : kind === 'ratchet'
                  ? 0.24 + clampedIntensity * 0.2
                  : 0.26;
          const mainEnd =
            kind === 'station' ? 0.022 : kind === 'vault-lock' ? 0.028 : 0.014;

          mainFilter.frequency.setValueAtTime(freq * jitter, now);
          mainFilter.Q.setValueAtTime(qVal, now);

          const mainGain = ctx.createGain();
          mainGain.gain.setValueAtTime(0.001, now);
          mainGain.gain.linearRampToValueAtTime(mainPeak, now + 0.0012);
          mainGain.gain.exponentialRampToValueAtTime(0.0008, now + mainEnd);

          mainNoise.connect(mainFilter);
          mainFilter.connect(mainGain);
          mainGain.connect(ctx.destination);
          mainNoise.start(now);
          mainNoise.stop(now + mainEnd + 0.004);

          if (kind === 'station' || kind === 'vault-lock') {
            // Layer 2: High steel chamfer micro-snap (4.2kHz)
            const snapNoise = ctx.createBufferSource();
            snapNoise.buffer = noiseBuf;
            const snapFilter = ctx.createBiquadFilter();
            snapFilter.type = 'bandpass';
            snapFilter.frequency.setValueAtTime((kind === 'vault-lock' ? 3200 : 4200) * jitter, now);
            snapFilter.Q.setValueAtTime(3.2, now);

            const snapGain = ctx.createGain();
            snapGain.gain.setValueAtTime(0.001, now);
            snapGain.gain.linearRampToValueAtTime(kind === 'vault-lock' ? 0.36 : 0.34, now + 0.0008);
            snapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.012);

            snapNoise.connect(snapFilter);
            snapFilter.connect(snapGain);
            snapGain.connect(ctx.destination);
            snapNoise.start(now);
            snapNoise.stop(now + 0.015);
          }

          if (kind === 'station' || kind === 'vault-lock' || kind === 'ratchet') {
            // Layer 3: Fixed-frequency machined housing/tooth resonance (pitch scales physically with spin speed)
            const bodyOsc = ctx.createOscillator();
            bodyOsc.type = 'sine';
            const bodyFreq =
              kind === 'vault-lock'
                ? 145
                : kind === 'ratchet'
                  ? 420 + clampedIntensity * 260
                  : 310;
            const bodyPeak = kind === 'vault-lock' ? 0.24 : kind === 'ratchet' ? 0.075 : 0.18;
            const bodyEnd = kind === 'vault-lock' ? 0.042 : kind === 'ratchet' ? 0.011 : 0.022;

            bodyOsc.frequency.setValueAtTime(bodyFreq * jitter, now);

            const bodyGain = ctx.createGain();
            bodyGain.gain.setValueAtTime(0.001, now);
            bodyGain.gain.linearRampToValueAtTime(bodyPeak, now + 0.0014);
            bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + bodyEnd);

            bodyOsc.connect(bodyGain);
            bodyGain.connect(ctx.destination);
            bodyOsc.start(now);
            bodyOsc.stop(now + bodyEnd + 0.003);
          }
        } catch {
          // Ignore audio errors on restricted autoplay contexts
        }
      },
      [getOrCreateAudioCtx, getNoiseBuffer]
    );

    const geometry = useMemo(() => {
      const cx = 300;
      const cy = 300;

      const knurlNotches = Array.from({ length: 120 }, (_, i) => {
        const rad = ((i / 120) * 360 * Math.PI) / 180;
        const isMajor = i % 10 === 0;
        const isMid = i % 5 === 0 && !isMajor;
        const rOuter = 270;
        const rInner = isMajor ? 256 : isMid ? 260 : 263;
        return {
          x1: (cx + rOuter * Math.cos(rad)).toFixed(2),
          y1: (cy + rOuter * Math.sin(rad)).toFixed(2),
          x2: (cx + rInner * Math.cos(rad)).toFixed(2),
          y2: (cy + rInner * Math.sin(rad)).toFixed(2),
          strokeWidth: isMajor ? '1.35' : isMid ? '0.95' : '0.65',
          opacity: isMajor ? '0.9' : '0.55',
        };
      });

      const scaleTicks: Array<{
        x1: string;
        y1: string;
        x2: string;
        y2: string;
        strokeWidth: string;
        opacity: string;
      }> = [];
      const midDegrees: Array<{ x: string; y: string; deg: number }> = [];

      for (let deg = 0; deg < 360; deg += 2) {
        const rad = (deg * Math.PI) / 180;
        const isSlot = deg % ITEM_STEP_DEG === 0 && deg <= totalSweepDeg;
        const isSubMajor = deg % 16 === 0 && !isSlot;
        const isEight = deg % 8 === 0 && !isSlot && !isSubMajor;
        const rOuter = 235;
        const rInner = isSlot ? 214 : isSubMajor ? 220 : isEight ? 224 : 229;

        scaleTicks.push({
          x1: (cx + rOuter * Math.cos(rad)).toFixed(2),
          y1: (cy + rOuter * Math.sin(rad)).toFixed(2),
          x2: (cx + rInner * Math.cos(rad)).toFixed(2),
          y2: (cy + rInner * Math.sin(rad)).toFixed(2),
          strokeWidth: isSlot ? '1.75' : isSubMajor ? '1.05' : '0.6',
          opacity: isSlot ? '1' : isSubMajor ? '0.72' : '0.45',
        });

        if (deg % ITEM_STEP_DEG === ITEM_STEP_DEG / 2) {
          const rDeg = 188;
          midDegrees.push({
            x: (cx + rDeg * Math.cos(rad)).toFixed(2),
            y: (cy + rDeg * Math.sin(rad)).toFixed(2),
            deg,
          });
        }
      }

      const numerals = items.map((item, idx) => {
        const deg = idx * ITEM_STEP_DEG;
        const rad = (deg * Math.PI) / 180;
        const rNum = 188;
        return {
          idx,
          id: item.id,
          label: item.index,
          title: item.title,
          deg,
          nx: (cx + rNum * Math.cos(rad)).toFixed(2),
          ny: (cy + rNum * Math.sin(rad)).toFixed(2),
          dotX: (cx + 158 * Math.cos(rad)).toFixed(2),
          dotY: (cy + 158 * Math.sin(rad)).toFixed(2),
        };
      });

      return { knurlNotches, scaleTicks, midDegrees, numerals };
    }, [items, totalSweepDeg]);

    // Continuous scroll-coupled rotation via single gsap.quickTo (zero React re-renders or competing tweens)
    const lastProgressAtRef = useRef(0);
    const worksProgressRef = useRef(0);
    const warpProgressRef = useRef(0);

    const kickPawl = useCallback((direction: 1 | -1) => {
      const pawl = pawlRef.current;
      if (!pawl) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.killTweensOf(pawl);
      gsap.fromTo(
        pawl,
        { rotation: direction * 7, svgOrigin: '618 300' },
        {
          rotation: 0,
          svgOrigin: '618 300',
          duration: 0.56,
          ease: 'elastic.out(1.2, 0.4)',
        }
      );
    }, []);

    useEffect(() => {
      const rotor = rotorRef.current;
      if (!rotor) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.set(rotor, { svgOrigin: '300 300' });
      quickRotateRef.current = reduced
        ? null
        : gsap.quickTo(rotor, 'rotation', { duration: 0.28, ease: 'power3.out' });

      const applyRotationAndAudio = () => {
        if (reduced) return;

        lastProgressAtRef.current = performance.now();
        const worksClamped = Math.min(1, Math.max(0, worksProgressRef.current));
        const warpClamped = Math.min(1, Math.max(0, warpProgressRef.current));
        const baseDeg = worksClamped * totalSweepDeg;
        const warpSpinDeg = Math.pow(warpClamped, 1.55) * 1080;
        const deg = baseDeg + warpSpinDeg;
        const prevDeg = lastDegRef.current;
        lastDegRef.current = deg;

        quickRotateRef.current?.(-deg);

        if (angleTextRef.current) {
          const displayDeg = deg > 360 ? deg % 360 : deg;
          angleTextRef.current.textContent = `${displayDeg.toFixed(1).padStart(5, '0')}°`;
        }
        if (detentTextRef.current) {
          detentTextRef.current.textContent =
            warpClamped > 0.02
              ? 'VAULT'
              : `${String(Math.round(worksClamped * 100)).padStart(2, '0')}%`;
        }

        // During Dial Spin-Warp into the center vault, play accelerating mechanical ratchet chatter + deep vault latch lock
        if (warpClamped > 0.01) {
          if (warpClamped >= 0.94) {
            if (!vaultLockFiredRef.current) {
              vaultLockFiredRef.current = true;
              void playDetentClick('vault-lock', 1);
            }
            return;
          }
          vaultLockFiredRef.current = false;

          const warpTooth = Math.floor(warpSpinDeg / 14);
          if (warpTooth !== lastWarpToothRef.current) {
            lastWarpToothRef.current = warpTooth;
            void playDetentClick('ratchet', warpClamped);
          }
          return;
        }
        lastWarpToothRef.current = -1;
        vaultLockFiredRef.current = false;

        // Fire heavy station detent right on unit marks (01=0°, 02=32°, 03=64°, 04=96°), never at 16°/48°/80° half marks
        if (engagedStationRef.current !== -1) {
          const lockedDeg = engagedStationRef.current * ITEM_STEP_DEG;
          if (Math.abs(deg - lockedDeg) > 6) {
            engagedStationRef.current = -1;
          }
        }

        let hitStation = -1;
        for (let i = 0; i < count; i += 1) {
          const stationDeg = i * ITEM_STEP_DEG;
          const enteredZone = Math.abs(deg - stationDeg) <= 2.5;
          const crossedStation =
            (prevDeg < stationDeg && deg >= stationDeg) ||
            (prevDeg > stationDeg && deg <= stationDeg);
          if ((enteredZone || crossedStation) && engagedStationRef.current !== i) {
            hitStation = i;
          }
        }

        const notchIndex = Math.round(deg / 8);
        if (hitStation !== -1) {
          engagedStationRef.current = hitStation;
          lastNotchRef.current = notchIndex;
          kickPawl(deg >= prevDeg ? 1 : -1);
          void playDetentClick('station');
        } else if (notchIndex !== lastNotchRef.current) {
          lastNotchRef.current = notchIndex;
          if (notchIndex % 4 !== 0) {
            void playDetentClick('ratchet', 0.35);
          }
        }
      };

      const onWorksProgress = (e: Event) => {
        const p = (e as CustomEvent<{ progress: number }>).detail?.progress;
        if (typeof p !== 'number') return;
        worksProgressRef.current = p;
        applyRotationAndAudio();
      };

      const onDialWarp = (e: Event) => {
        const p = (e as CustomEvent<{ progress: number }>).detail?.progress;
        if (typeof p !== 'number') return;
        warpProgressRef.current = p;
        applyRotationAndAudio();
      };

      window.addEventListener('adventure:works-progress', onWorksProgress);
      window.addEventListener('adventure:works-dial-warp', onDialWarp);
      return () => {
        window.removeEventListener('adventure:works-progress', onWorksProgress);
        window.removeEventListener('adventure:works-dial-warp', onDialWarp);
        quickRotateRef.current = null;
      };
    }, [count, totalSweepDeg, playDetentClick, kickPawl]);

    useEffect(() => {
      const rotor = rotorRef.current;
      if (!rotor) return;

      const targetAngle = -activeIndex * ITEM_STEP_DEG;
      const direction: 1 | -1 = activeIndex >= prevIndexRef.current ? 1 : -1;
      const changed = prevIndexRef.current !== activeIndex;
      prevIndexRef.current = activeIndex;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animate = !isFirstRenderRef.current;
      const scrollIdle = performance.now() - lastProgressAtRef.current > 400;

      if (!animate || reduced) {
        gsap.set(rotor, { rotation: targetAngle, svgOrigin: '300 300' });
      } else if (changed && scrollIdle) {
        quickRotateRef.current?.(targetAngle);
      }

      if (!animate || (changed && scrollIdle)) {
        if (angleTextRef.current) {
          angleTextRef.current.textContent = `${(activeIndex * ITEM_STEP_DEG).toFixed(1).padStart(5, '0')}°`;
        }
        if (detentTextRef.current) {
          const nextPct = count > 1 ? Math.round((activeIndex / (count - 1)) * 100) : 0;
          detentTextRef.current.textContent = `${String(nextPct).padStart(2, '0')}%`;
        }
      }

      // Only trigger fallback SFX/pawl when activeIndex jumped outside scroll-driven progression
      if (animate && changed && scrollIdle) {
        engagedStationRef.current = activeIndex;
        lastDegRef.current = activeIndex * ITEM_STEP_DEG;
        kickPawl(direction);
        playDetentClick('station');
      }
      isFirstRenderRef.current = false;
    }, [activeIndex, count, playDetentClick, kickPawl]);

    const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button, [role="button"]')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragStartRef.current = { y: e.clientY, active: true };
    }, []);

    const handlePointerUp = useCallback(
      (e: ReactPointerEvent<HTMLDivElement>) => {
        const start = dragStartRef.current;
        dragStartRef.current = null;
        if (!start?.active) return;

        const dy = e.clientY - start.y;
        if (Math.abs(dy) < 26) return;

        const next = dy < 0 ? Math.min(count - 1, activeIndex + 1) : Math.max(0, activeIndex - 1);
        if (next !== activeIndex) onSelect(next);
      },
      [activeIndex, count, onSelect]
    );

    return (
      <>
        <div
          id="dial-hit-area"
          className="cad-dial"
          role="region"
          aria-label="Rotary Works Index Dial"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartRef.current = null;
          }}
        >
          {/* LAYER A: Stationary Outer Machined Bezel */}
          <svg className="dial-layer layer-bezel" viewBox="0 0 600 600" fill="none">
            <defs>
              <linearGradient id="bezel-ao" x1="12%" y1="10%" x2="88%" y2="90%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#EFECE5" />
                <stop offset="100%" stopColor="#D6D4CA" />
              </linearGradient>
              <radialGradient id="bezel-recess" cx="50%" cy="50%" r="50%">
                <stop offset="76%" stopColor="#F4F3EF" />
                <stop offset="93%" stopColor="#E3E1D8" />
                <stop offset="100%" stopColor="#C9C7BD" />
              </radialGradient>
            </defs>
            <circle
              cx="300"
              cy="300"
              r="290"
              fill="url(#bezel-ao)"
              stroke="#181A18"
              strokeWidth="1.6"
            />
            <circle cx="300" cy="300" r="282" stroke="#181A18" strokeWidth="0.75" opacity="0.6" />
            <circle
              cx="300"
              cy="300"
              r="272"
              fill="url(#bezel-recess)"
              stroke="#181A18"
              strokeWidth="1.15"
            />
          </svg>

          {/* LAYER B: Rotating Knurled Ring + Engraved Scale + Index Numerals */}
          <svg className="dial-layer layer-rotor" viewBox="0 0 600 600" fill="none">
            <defs>
              <linearGradient id="knurl-metal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="52%" stopColor="#EEECE5" />
                <stop offset="100%" stopColor="#D5D3C9" />
              </linearGradient>
              <radialGradient id="scale-face" cx="55%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#F5F4EF" />
                <stop offset="100%" stopColor="#E4E2D9" />
              </radialGradient>
              <mask id="knurl-ring-mask">
                <rect width="600" height="600" fill="white" />
                <circle cx="300" cy="300" r="236" fill="black" />
              </mask>
            </defs>

            <g ref={rotorRef} id="dial-rotor">
              <circle cx="300" cy="300" r="270" fill="url(#knurl-metal)" mask="url(#knurl-ring-mask)" />
              <circle cx="300" cy="300" r="270" stroke="#181A18" strokeWidth="1.35" />
              <circle cx="300" cy="300" r="256" stroke="#181A18" strokeWidth="0.7" opacity="0.65" />
              <circle cx="300" cy="300" r="236" stroke="#181A18" strokeWidth="1.15" />

              <g>
                {geometry.knurlNotches.map((n, i) => (
                  <line
                    key={i}
                    x1={n.x1}
                    y1={n.y1}
                    x2={n.x2}
                    y2={n.y2}
                    stroke="#181A18"
                    strokeWidth={n.strokeWidth}
                    opacity={n.opacity}
                  />
                ))}
              </g>

              <circle cx="300" cy="300" r="235" fill="url(#scale-face)" stroke="#181A18" strokeWidth="1" />
              <circle cx="300" cy="300" r="214" stroke="#181A18" strokeWidth="0.7" opacity="0.55" />
              <circle cx="300" cy="300" r="158" stroke="#181A18" strokeWidth="0.95" opacity="0.85" />

              <g>
                {geometry.scaleTicks.map((t, i) => (
                  <line
                    key={i}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke="#181A18"
                    strokeWidth={t.strokeWidth}
                    opacity={t.opacity}
                  />
                ))}
              </g>

              <g>
                {geometry.midDegrees.map((m, i) => (
                  <text
                    key={i}
                    x={m.x}
                    y={m.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#52514C"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    transform={`rotate(${m.deg} ${m.x} ${m.y})`}
                  >
                    {m.deg}°
                  </text>
                ))}

                {geometry.numerals.map((item) => {
                  const isActive = item.idx === activeIndex;
                  return (
                    <g
                      key={item.id}
                      className="cad-dial__numeral-hit"
                      role="button"
                      tabIndex={0}
                      aria-label={`Rotate dial to ${item.label}: ${item.title}`}
                      onClick={() => onSelect(item.idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelect(item.idx);
                        }
                      }}
                    >
                      <circle cx={item.nx} cy={item.ny} r="22" fill="transparent" />
                      <circle
                        cx={item.dotX}
                        cy={item.dotY}
                        r={isActive ? '3.5' : '2.6'}
                        fill={isActive ? '#4A5844' : '#181A18'}
                      />
                      <text
                        x={item.nx}
                        y={item.ny}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isActive ? '#4A5844' : '#181A18'}
                        fontSize="21"
                        fontWeight="600"
                        letterSpacing="1"
                        fontFamily="JetBrains Mono, monospace"
                        transform={`rotate(${item.deg} ${item.nx} ${item.ny})`}
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </g>
          </svg>

          {/* LAYER C: Stationary Central Telemetry Hub */}
          <svg className="dial-layer layer-hub" viewBox="0 0 600 600" fill="none">
            <defs>
              <radialGradient id="hub-ao" cx="35%" cy="30%" r="75%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#F3F2ED" />
                <stop offset="100%" stopColor="#DDDCD2" />
              </radialGradient>
            </defs>
            <circle cx="300" cy="300" r="144" fill="url(#hub-ao)" stroke="#181A18" strokeWidth="1.4" />
            <circle cx="300" cy="300" r="134" stroke="#181A18" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.55" />

            <circle cx="300" cy="300" r="10" fill="#F4F3EF" stroke="#181A18" strokeWidth="1.2" />
            <circle cx="300" cy="300" r="3" fill="#4A5844" />
            <line x1="312" y1="300" x2="438" y2="300" stroke="#181A18" strokeWidth="0.7" opacity="0.4" />
            <line x1="300" y1="168" x2="300" y2="288" stroke="#181A18" strokeWidth="0.7" opacity="0.4" />
            <line x1="300" y1="312" x2="300" y2="432" stroke="#181A18" strokeWidth="0.7" opacity="0.4" />

            <g fontFamily="JetBrains Mono, monospace">
              <text x="328" y="264" fill="#52514C" fontSize="9" letterSpacing="1.8">
                INDEX
              </text>
              <text x="328" y="286" fill="#181A18" fontSize="20" fontWeight="600" letterSpacing="0.8">
                {String(activeIndex + 1).padStart(2, '0')}/{String(count).padStart(2, '0')}
              </text>

              <text x="328" y="320" fill="#52514C" fontSize="8.5" letterSpacing="1.6">
                ANGLE
              </text>
              <text ref={angleTextRef} x="328" y="336" fill="#181A18" fontSize="13" fontWeight="500">
                {currentDeg.toFixed(1).padStart(5, '0')}°
              </text>

              <text x="328" y="357" fill="#52514C" fontSize="8.5" letterSpacing="1.6">
                DETENT
              </text>
              <text ref={detentTextRef} x="328" y="372" fill="#4A5844" fontSize="12" fontWeight="600">
                {String(pct).padStart(2, '0')}%
              </text>
            </g>
          </svg>

          {/* LAYER D: Curved Aperture Window, Micro Vernier Ticks & Split-Tip Pawl */}
          <svg className="dial-layer" style={{ pointerEvents: 'none' }} viewBox="0 0 600 600" fill="none">
            <g id="vernier-reticle">
              <g id="curved-aperture-window" stroke="#181A18">
                <path d="M 464.18,275.46 A 166 166 0 0 1 464.18,324.54" strokeWidth="1.15" />
                <path d="M 509.67,268.66 A 212 212 0 0 1 509.67,331.34" strokeWidth="1.15" />
                <line x1="464.18" y1="275.46" x2="473.08" y2="274.13" strokeWidth="1.15" />
                <line x1="500.77" y1="270.00" x2="509.67" y2="268.66" strokeWidth="1.15" />
                <line x1="464.18" y1="324.54" x2="473.08" y2="325.87" strokeWidth="1.15" />
                <line x1="500.77" y1="330.00" x2="509.67" y2="331.34" strokeWidth="1.15" />
                <line x1="448" y1="300" x2="462" y2="300" strokeWidth="1.15" opacity="0.85" />
                <circle cx="462" cy="300" r="1.6" fill="#4A5844" stroke="none" />
              </g>

              <g id="micro-vernier-scale" fontFamily="JetBrains Mono, monospace">
                <path d="M 591.48,261.62 A 294 294 0 0 1 591.48,338.38" stroke="#181A18" strokeWidth="0.65" opacity="0.45" />
                <line x1="588.41" y1="269.69" x2="597.36" y2="268.75" stroke="#181A18" strokeWidth="0.95" opacity="0.8" />
                <text x="601" y="271.5" fill="#52514C" fontSize="7.5">
                  -2
                </text>
                <line x1="589.60" y1="284.82" x2="598.59" y2="284.35" stroke="#181A18" strokeWidth="0.95" opacity="0.85" />
                <text x="602" y="286.5" fill="#52514C" fontSize="7">
                  -1
                </text>
                <line x1="585.50" y1="300.00" x2="603.50" y2="300.00" stroke="#4A5844" strokeWidth="1.65" />
                <line x1="589.60" y1="315.18" x2="598.59" y2="315.65" stroke="#181A18" strokeWidth="0.95" opacity="0.85" />
                <text x="602" y="317.8" fill="#52514C" fontSize="7">
                  +1
                </text>
                <line x1="588.41" y1="330.31" x2="597.36" y2="331.25" stroke="#181A18" strokeWidth="0.95" opacity="0.8" />
                <text x="601" y="333.5" fill="#52514C" fontSize="7.5">
                  +2
                </text>
              </g>

              <g id="pawl-assembly">
                <g ref={pawlRef} id="pawl-arm">
                  <path
                    d="M 610,293.8 L 535,298.35 L 544,299.35 L 605,297.15 Z"
                    fill="#F4F3EF"
                    fillOpacity="0.92"
                    stroke="#181A18"
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 610,306.2 L 535,301.65 L 544,300.65 L 605,302.85 Z"
                    fill="#F4F3EF"
                    fillOpacity="0.92"
                    stroke="#181A18"
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                  <line x1="582" y1="296.8" x2="582" y2="303.2" stroke="#181A18" strokeWidth="0.9" />
                  <line x1="564" y1="297.6" x2="564" y2="302.4" stroke="#181A18" strokeWidth="0.75" opacity="0.75" />
                  <circle cx="531" cy="300" r="1.65" fill="#4A5844" />
                </g>

                <circle cx="618" cy="300" r="10.5" fill="#F4F3EF" stroke="#181A18" strokeWidth="1.25" />
                <circle cx="618" cy="300" r="6.2" fill="none" stroke="#181A18" strokeWidth="0.8" opacity="0.8" />
                <circle cx="618" cy="300" r="2.9" fill="#4A5844" />
                <circle ref={pawlAnchorRef} id="pawl-pivot-anchor" cx="629" cy="300" r="1.4" fill="#181A18" opacity="0.8" />
              </g>
            </g>
          </svg>
        </div>

        {/* Mobile Compact Detent Strip (<= 900px) */}
        <div className="cad-dial__mobile-strip" role="tablist" aria-label="Expedition dial selector">
          <span className="cad-dial__mobile-kicker font-mono">DIAL // {currentDeg.toFixed(0)}°</span>
          <div className="cad-dial__mobile-pills">
            {items.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`cad-dial__mobile-btn font-mono${isActive ? ' is-active' : ''}`}
                  onClick={() => onSelect(idx)}
                  aria-label={`Select expedition ${item.index}: ${item.title}`}
                >
                  {item.index}
                </button>
              );
            })}
          </div>
        </div>
      </>
    );
  }
);

CombinationDial.displayName = 'CombinationDial';

export default CombinationDial;
