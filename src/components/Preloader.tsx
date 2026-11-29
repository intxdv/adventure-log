import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useAssetReadiness } from '../hooks/useAssetReadiness';
import { unlockAudio } from '../utils/soundEngine';
import './Preloader.css';

interface PreloaderProps {
  onComplete?: () => void;
}

const PRELOADER_SEEN_KEY = 'adventure-log:preloader-seen';

const hasSeenPreloaderInSession = (): boolean => {
  try {
    return window.sessionStorage.getItem(PRELOADER_SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const markPreloaderSeenInSession = (): void => {
  try {
    window.sessionStorage.setItem(PRELOADER_SEEN_KEY, '1');
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }
};

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { isReady, progress: targetAssetProgress } = useAssetReadiness();
  const [displayedProgress, setDisplayedProgress] = useState(0);
  const [isAwaitingEntry, setIsAwaitingEntry] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const isRepeatVisitRef = useRef(hasSeenPreloaderInSession());
  const hasTriggeredRevealRef = useRef(false);
  const currentProgressRef = useRef(0);
  const enterButtonRef = useRef<HTMLButtonElement | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Force viewport to top on initial mount & disable browser scrollRestoration caching
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
  }, []);

  // Lock scroll input while preloader is active without toggling body overflow (avoids 17px scrollbar layout shift)
  useEffect(() => {
    if (isDismissed || isRevealing) return;

    window.scrollTo(0, 0);

    const preventScroll = (event: Event) => {
      event.preventDefault();
    };

    const preventScrollKeys = (event: KeyboardEvent) => {
      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'PageUp' ||
        event.key === 'PageDown' ||
        event.key === 'Home' ||
        event.key === 'End' ||
        event.key === ' '
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventScrollKeys);

    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventScrollKeys);
    };
  }, [isDismissed, isRevealing]);

  const triggerRevealSequence = useCallback(() => {
    if (hasTriggeredRevealRef.current) return;
    hasTriggeredRevealRef.current = true;

    setDisplayedProgress(100);
    markPreloaderSeenInSession();

    // Reset scroll behind the still-opaque curtain during the hold window
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    window.dispatchEvent(new CustomEvent('adventure:preloader-reset'));

    const holdDuration = isRepeatVisitRef.current ? 200 : 350;

    // Zen pacing: hold 100% briefly before smooth curtain lift
    pauseTimerRef.current = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      window.dispatchEvent(new CustomEvent('adventure:preloader-reset'));
      setIsRevealing(true);
      // Smooth curtain fade transition (750ms)
      dismissTimerRef.current = setTimeout(() => {
        setIsDismissed(true);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        onComplete?.();
      }, 750);
    }, holdDuration);
  }, [onComplete]);

  const handleEnter = useCallback(() => {
    if (!isAwaitingEntry || hasTriggeredRevealRef.current) return;
    unlockAudio();
    triggerRevealSequence();
  }, [isAwaitingEntry, triggerRevealSequence]);

  // Smoothly interpolate displayed progress across a measured ~2.0s curve, bound to true asset readiness
  useEffect(() => {
    if (isDismissed || isAwaitingEntry) return;

    let animationFrameId: number;
    let startTime: number | null = null;
    const minDuration = isRepeatVisitRef.current ? 1000 : 2000; // Shorter 1s curve on repeat visits in same tab session

    const updateProgress = (timestamp: number) => {
      if (hasTriggeredRevealRef.current) return;
      if (!startTime) startTime = timestamp;

      const elapsed = timestamp - startTime;
      const timeRatio = Math.min(elapsed / minDuration, 1);

      // Smooth S-curve easing
      const easedTimeRatio = timeRatio < 0.5
        ? 4 * timeRatio * timeRatio * timeRatio
        : 1 - Math.pow(-2 * timeRatio + 2, 3) / 2;

      const timeBasedProgress = Math.floor(easedTimeRatio * 100);

      // Cap at 92% until all critical images are 100% decoded
      const currentCap = isReady ? 100 : Math.min(92, targetAssetProgress);
      const calculated = Math.min(timeBasedProgress, currentCap);

      currentProgressRef.current = calculated;
      setDisplayedProgress(calculated);

      if (isReady && timeRatio >= 1 && calculated >= 100) {
        setIsAwaitingEntry(true);
      } else {
        animationFrameId = requestAnimationFrame(updateProgress);
      }
    };

    animationFrameId = requestAnimationFrame(updateProgress);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isReady, targetAssetProgress, isDismissed, isAwaitingEntry]);

  // Allow Enter or Space key to enter once loading reaches 100%
  useEffect(() => {
    if (!isAwaitingEntry || isRevealing || isDismissed) return;

    enterButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAwaitingEntry, isRevealing, isDismissed, handleEnter]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, []);

  if (isDismissed) return null;

  return (
    <aside
      id="preloader-curtain"
      className={`preloader-curtain ${isAwaitingEntry ? 'is-ready' : ''} ${isRevealing ? 'is-revealing' : ''}`}
      aria-label="Selvagant Archival Preloader"
      onClick={isAwaitingEntry && !isRevealing ? handleEnter : undefined}
    >
      {/* Centered Brand Stage */}
      <div className="preloader-stage" aria-hidden={isRevealing}>
        {/* Official Selvagant Emblem (88px x 51px) */}
        <div className="preloader-emblem-wrap">
          <img
            src="/logo/Logo SVG/Logo-deep-ink.svg"
            alt="Selvagant Emblem"
            className="preloader-emblem-img"
            width="88"
            height="51"
            loading="eager"
            decoding="async"
          />
        </div>

        {/* Wordmark Hierarchy */}
        <h1 className="preloader-brand-title">
          SELVAGANT
        </h1>
        <p className="preloader-brand-sub">
          ADVENTURE LOG
        </p>

        {/* Minimalist 160px Hairline Progress Track */}
        <div className="preloader-progress-track" aria-hidden="true">
          <div
            className="preloader-progress-bar"
            style={{ transform: `scaleX(${displayedProgress / 100})` }}
          />
        </div>

        {/* Monospaced Percentage Counter */}
        <span className="preloader-counter" aria-live="polite">
          {String(displayedProgress).padStart(2, '0')}%
        </span>

        {/* Interactive Entry Prompt (unlocks Web Audio API on user gesture) */}
        <div className={`preloader-entry-slot ${isAwaitingEntry ? 'is-visible' : ''}`}>
          <button
            ref={enterButtonRef}
            type="button"
            className="preloader-enter-btn"
            onClick={(event) => {
              event.stopPropagation();
              handleEnter();
            }}
            disabled={!isAwaitingEntry || isRevealing}
            tabIndex={isAwaitingEntry && !isRevealing ? 0 : -1}
          >
            ENTER EXPEDITION
          </button>
          <span className="preloader-entry-hint" aria-hidden="true">
            CLICK ANYWHERE OR PRESS ENTER
          </span>
        </div>
      </div>
    </aside>
  );
};
