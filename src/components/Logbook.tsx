import React, { useEffect, useState, useCallback } from 'react';
import { fetchApprovedMemos, formatRelativeTime } from '../lib/supabase';
import type { LogbookMemo } from '../types';
import { MemoStudioModal } from './MemoStudioModal';
import './Logbook.css';

const PAPER_VARIANTS = ['paper-ivory', 'paper-cream', 'paper-olive'] as const;
const TILT_ANGLES = [-1.8, 1.4, -1.1, 1.9, -1.4, 1.1];
const TAPE_POSITIONS = ['tape-top-center', 'tape-top-corners', 'tape-diagonal-right', 'tape-top-center'];

export const Logbook: React.FC = () => {
  const [memos, setMemos] = useState<LogbookMemo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);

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

  return (
    <section id="logbook" className="logbook-section" aria-labelledby="logbook-heading">
      <div className="logbook-container">
        {/* Editorial Header */}
        <header className="logbook-header">
          <div className="logbook-header-left">
            <span className="tag-badge font-mono">[ 04 // LOGBOOK ]</span>
            <h2 id="logbook-heading" className="logbook-headline font-display">
              Visitor <em className="logbook-headline-italic font-serif">logbook.</em>
            </h2>
            <p className="logbook-subtitle font-body">
              Notes, trail thoughts, and dispatches pinned to the board. Leave a memo in the
              postbox—every note is reviewed before going up on the wall.
            </p>
          </div>

          <div className="logbook-header-right">
            <div className="logbook-meta-status font-mono">
              <span className="logbook-status-dot" aria-hidden="true" />
              <span>POSTBOX OPEN · {memos.length} PINNED</span>
            </div>
            <button
              type="button"
              onClick={() => setIsStudioOpen(true)}
              className="logbook-cta-btn cursor-target font-mono"
              aria-label="Open memo typewriter studio"
            >
              <span>WRITE A MEMO</span>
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
          <div className="logbook-state-box font-mono">
            <span>THE WALL IS EMPTY. BE THE FIRST TO DROP A MEMO.</span>
          </div>
        ) : (
          <div className="scrapbook-wall" role="list" aria-label="Pinned visitor memos">
            {memos.map((memo, index) => {
              const paperClass = PAPER_VARIANTS[index % PAPER_VARIANTS.length];
              const tilt = TILT_ANGLES[index % TILT_ANGLES.length];
              const tapeClass = TAPE_POSITIONS[index % TAPE_POSITIONS.length];
              const logNumber = String(memos.length - index).padStart(3, '0');

              return (
                <article
                  key={memo.id}
                  role="listitem"
                  className={`scrapbook-slip ${paperClass} ${tapeClass} ${memo.is_pinned ? 'is-pinned' : ''}`}
                  style={{ '--slip-tilt': `${tilt}deg` } as React.CSSProperties}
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
                    {memo.is_pinned && <span className="slip-pinned-stamp">PINNED ★</span>}
                  </div>

                  {/* Message Body */}
                  <blockquote className="slip-quote font-serif">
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
      <MemoStudioModal
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        onSubmitted={loadMemos}
      />
    </section>
  );
};

export default Logbook;
