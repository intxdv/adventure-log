import React, { lazy, Suspense, useEffect, useState, useCallback, useRef } from 'react';
import { fetchApprovedMemos, formatRelativeTime } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import type { LogbookMemo } from '../types';
import './Logbook.css';

const MemoStudioModal = lazy(() =>
  import('./MemoStudioModal').then((m) => ({ default: m.MemoStudioModal }))
);

const PAPER_VARIANTS = ['paper-ivory', 'paper-cream', 'paper-olive'] as const;
const TILT_ANGLES = [-1.8, 1.4, -1.1, 1.9, -1.4, 1.1];
const TAPE_POSITIONS = ['tape-top-center', 'tape-top-corners', 'tape-diagonal-right', 'tape-top-center'];

export const Logbook: React.FC = () => {
  const [memos, setMemos] = useState<LogbookMemo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [isWallRevealed, setIsWallRevealed] = useState<boolean>(false);
  const wallRef = useRef<HTMLDivElement>(null);

  const loadMemos = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchApprovedMemos();
      setMemos(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load logbook notes.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemos();
  }, [loadMemos]);

  // Idle-prefetch MemoStudioModal chunk so opening the studio has zero network wait
  useEffect(() => {
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const prefetch = () => {
      void import('./MemoStudioModal');
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(prefetch, { timeout: 3000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isLoading || memos.length === 0) return;
    const wallEl = wallRef.current;
    if (!wallEl || typeof IntersectionObserver === 'undefined') {
      setIsWallRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsWallRevealed(true);
          } else if (entry.boundingClientRect.top > 0) {
            // Reset when scrolled back up above the section so exit + re-entry replay cleanly
            setIsWallRevealed(false);
          }
        }
      },
      { threshold: 0.22, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(wallEl);
    return () => observer.disconnect();
  }, [isLoading, memos.length]);

  return (
    <section id="logbook" className="logbook-section" aria-labelledby="logbook-heading">
      <div className="logbook-container">
        {/* Editorial Header */}
        <header className="logbook-header">
          <div className="logbook-header-left">
            <span className="tag-badge font-mono">[ 04 // VISITOR LOG ]</span>
            <h2 id="logbook-heading" className="logbook-headline font-display">
              Visitor <em className="logbook-headline-italic">Log.</em>
            </h2>
            <p className="logbook-subtitle font-body">
              Got a thought, question, or just passing through? Leave a note here.
            </p>
          </div>

          <div className="logbook-header-right">
            <button
              type="button"
              onClick={() => {
                trackEvent('logbook_open_studio');
                setIsStudioOpen(true);
              }}
              className="logbook-cta-btn cursor-target font-mono"
              aria-label="Open memo typewriter studio"
            >
              <span>LEAVE A MEMO</span>
              <span className="logbook-cta-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </header>

        {/* Scrapbook Wall */}
        {isLoading ? (
          <div className="logbook-state-box font-mono" role="status">
            <span>LOADING PINNED SLIPS...</span>
          </div>
        ) : errorMsg ? (
          <div className="logbook-state-box font-mono" role="alert">
            <span>COULD NOT LOAD LOGBOOK: {errorMsg}</span>
            <button type="button" onClick={loadMemos} className="logbook-retry-btn font-mono">
              RETRY
            </button>
          </div>
        ) : memos.length === 0 ? (
          <div className="logbook-state-box logbook-empty-state">
            <p className="logbook-empty-copy font-body">
              The wall is quiet for now. Be the first to leave a memo.
            </p>
            <button
              type="button"
              onClick={() => {
                trackEvent('logbook_open_studio');
                setIsStudioOpen(true);
              }}
              className="logbook-empty-link cursor-target font-mono"
              aria-label="Open memo typewriter studio"
            >
              <span>LEAVE THE FIRST MEMO</span>
              <span className="logbook-cta-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        ) : (
          <div
            ref={wallRef}
            className={`scrapbook-wall ${isWallRevealed ? 'is-revealed' : ''}`}
            role="list"
            aria-label="Pinned visitor memos"
          >
            {memos.map((memo, index) => {
              const paperClass = PAPER_VARIANTS[index % PAPER_VARIANTS.length];
              const tilt = TILT_ANGLES[index % TILT_ANGLES.length];
              const tapeClass = TAPE_POSITIONS[index % TAPE_POSITIONS.length];
              const logNumber = String(memos.length - index).padStart(3, '0');
              const staggerDelay = `${Math.min(index, 8) * 260}ms`;

              return (
                <article
                  key={memo.id}
                  role="listitem"
                  className={`scrapbook-slip ${paperClass} ${tapeClass} ${memo.is_pinned ? 'is-pinned' : ''}`}
                  style={
                    {
                      '--slip-tilt': `${tilt}deg`,
                      '--slip-delay': staggerDelay,
                    } as React.CSSProperties
                  }
                >
                  {/* Masking Tape Elements */}
                  <span className="masking-tape masking-tape-a" aria-hidden="true" />
                  {tapeClass === 'tape-top-corners' && (
                    <span className="masking-tape masking-tape-b" aria-hidden="true" />
                  )}

                  {/* Postmark Header */}
                  <div className="slip-postmark font-mono">
                    <span className="slip-postmark-id">
                      POSTMARK // #{logNumber} · {formatRelativeTime(memo.created_at)}
                    </span>
                  </div>

                  {/* Message Body */}
                  <blockquote className="slip-quote">
                    “{memo.message}”
                  </blockquote>

                  {/* Contributor Signature */}
                  <footer className="slip-signature font-mono">
                    <span className="slip-author-name">— {memo.name}</span>
                    {memo.handle && <span className="slip-author-handle">{memo.handle}</span>}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Typewriter & Postbox Studio Modal */}
      {isStudioOpen && (
        <Suspense fallback={null}>
          <MemoStudioModal
            isOpen={isStudioOpen}
            onClose={() => setIsStudioOpen(false)}
            onSubmitted={loadMemos}
          />
        </Suspense>
      )}
    </section>
  );
};

export default Logbook;
