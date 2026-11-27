import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { submitMemo } from '../lib/firebase';
import { trackEvent } from '../lib/analytics';
import { playPostboxDrop, playTypewriterKey } from '../utils/soundEngine';
import './MemoStudioModal.css';

export interface MemoStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

type StudioStage = 'identity' | 'writing' | 'sending' | 'done' | 'error';

export const MemoStudioModal: React.FC<MemoStudioModalProps> = ({
  isOpen,
  onClose,
  onSubmitted,
}) => {
  const [stage, setStage] = useState<StudioStage>('identity');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeKeyPulse, setActiveKeyPulse] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const letterPacketRef = useRef<HTMLDivElement>(null);
  const slotFlashRef = useRef<HTMLSpanElement>(null);
  const keyPulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset state whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setStage('identity');
    setErrorMsg(null);
    const focusTimer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 80);
    return () => clearTimeout(focusTimer);
  }, [isOpen]);

  const handleResetAndClose = useCallback(() => {
    setName('');
    setHandle('');
    setMessage('');
    setErrorMsg(null);
    onClose();
  }, [onClose]);

  // Escape key & background scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stage !== 'sending') {
        if (stage === 'done') {
          handleResetAndClose();
        } else {
          onClose();
        }
      }
    };

    const preventBgScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.memo-studio-scroll-area')) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', preventBgScroll, { passive: false });
    window.addEventListener('touchmove', preventBgScroll, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', preventBgScroll);
      window.removeEventListener('touchmove', preventBgScroll);
    };
  }, [isOpen, stage, onClose, handleResetAndClose]);

  useEffect(() => {
    if (stage === 'writing') {
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 90);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  // Cleanup key pulse timer
  useEffect(() => {
    return () => {
      if (keyPulseTimerRef.current) clearTimeout(keyPulseTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const handleIdentitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    trackEvent('logbook_identity_done');
    setStage('writing');
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    if (nextVal !== message) {
      const lastChar = nextVal.slice(-1);
      if (nextVal.length > message.length && lastChar === '\n') {
        void playTypewriterKey('return');
      } else if (nextVal.length > message.length && lastChar === ' ') {
        void playTypewriterKey('space');
      } else {
        void playTypewriterKey('key');
      }
    }
    setMessage(nextVal);
    setActiveKeyPulse(true);
    if (keyPulseTimerRef.current) clearTimeout(keyPulseTimerRef.current);
    keyPulseTimerRef.current = setTimeout(() => {
      setActiveKeyPulse(false);
    }, 110);
  };

  // Calculate gentle paper feed lift based on line breaks / length for desktop typewriter
  const lineCount = Math.max(1, message.split('\n').length, Math.ceil(message.length / 48));
  const paperFeedOffset = Math.min(72, Math.max(0, (lineCount - 2) * 14));

  const runFoldAndPostboxSequence = async () => {
    if (!name.trim() || !message.trim()) return;
    setStage('sending');
    setErrorMsg(null);

    const submitPromise = submitMemo({
      name,
      handle,
      message,
    });

    // Wait a tick for DOM nodes of 'sending' stage to mount
    await new Promise((r) => setTimeout(r, 60));

    const animPromise = new Promise<void>((resolve) => {
      const packet = letterPacketRef.current;
      const flash = slotFlashRef.current;
      if (!packet) {
        resolve();
        return;
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const tl = gsap.timeline({ onComplete: resolve });

      if (prefersReducedMotion) {
        void playPostboxDrop('drop');
        tl.fromTo(packet, { opacity: 1 }, { opacity: 0, duration: 0.2, ease: 'power1.out' });
        return;
      }

      tl.call(() => {
        void playPostboxDrop('fold');
      }, undefined, 0.02)
        .fromTo(
          packet,
          { y: -30, scaleY: 1, rotateX: 0, opacity: 1 },
          { y: 12, scaleY: 0.42, rotateX: 28, duration: 0.55, ease: 'power2.inOut' }
        )
        .call(() => {
          void playPostboxDrop('drop');
        }, undefined, '+=0.02')
        .to(packet, {
          y: 128,
          scaleY: 0.36,
          duration: 0.65,
          ease: 'power3.in',
        })
        .to(packet, { opacity: 0, duration: 0.15 }, '-=0.15');

      if (flash) {
        tl.call(() => {
          void playPostboxDrop('chime');
        }, undefined, '-=0.05').fromTo(
          flash,
          { opacity: 0.3, scale: 0.9 },
          { opacity: 1, scale: 1.15, duration: 0.25, yoyo: true, repeat: 1 },
          '<+0.05'
        );
      }
    });

    const [res] = await Promise.all([submitPromise, animPromise]);

    if (res.ok) {
      const device = typeof window !== 'undefined' && window.innerWidth <= 768 ? 'mobile' : 'desktop';
      trackEvent('logbook_memo_sent', { device });
      setStage('done');
      onSubmitted();
    } else {
      setErrorMsg(res.error || 'Could not deliver memo. Please try again.');
      setStage('error');
    }
  };

  return createPortal(
    <div
      className="memo-studio-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Visitor Memo Studio"
    >
      <div className="memo-studio-shell memo-studio-scroll-area">
        {/* Top Bar (hidden on final done/error result card to avoid redundant close action) */}
        {stage !== 'done' && stage !== 'error' && (
          <div className="memo-studio-topbar font-mono">
            <div className="memo-studio-topbar-left">
              <span className="memo-studio-kicker">[ VISITOR POSTBOX // MEMO STUDIO ]</span>
              {stage !== 'identity' && (
                <button
                  type="button"
                  className="memo-studio-from-chip"
                  onClick={() => stage === 'writing' && setStage('identity')}
                  disabled={stage !== 'writing'}
                  title={stage === 'writing' ? 'Edit sender identity' : undefined}
                >
                  FROM: <strong>{name}</strong>
                  {handle ? ` (${handle})` : ''}
                  {stage === 'writing' && <span className="chip-edit-hint"> · EDIT</span>}
                </button>
              )}
            </div>

            {stage !== 'sending' && (
              <button
                type="button"
                className="memo-studio-close-btn font-mono"
                onClick={onClose}
                aria-label="Close memo studio"
              >
                <span>CLOSE [ESC]</span>
              </button>
            )}
          </div>
        )}

        {/* STAGE 1: IDENTITY MODAL */}
        {stage === 'identity' && (
          <div className="memo-identity-card">
            <div className="memo-identity-header">
              <span className="memo-step-tag font-mono">STEP 01 // SENDER IDENTITY</span>
              <h3 className="memo-identity-title font-display">
                Who is writing this <em>memo?</em>
              </h3>
              <p className="memo-identity-desc font-body">
                Fill in your name before the paper rolls into the typewriter.
              </p>
            </div>

            <form className="memo-identity-form" onSubmit={handleIdentitySubmit}>
              <div className="memo-field-group">
                <label htmlFor="memo-from-name" className="memo-field-label font-mono">
                  FROM (YOUR NAME) *
                </label>
                <input
                  ref={nameInputRef}
                  id="memo-from-name"
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="memo-field-input"
                />
              </div>

              <div className="memo-field-group">
                <label htmlFor="memo-from-handle" className="memo-field-label font-mono">
                  HANDLE OR ORIGIN (OPTIONAL)
                </label>
                <input
                  id="memo-from-handle"
                  type="text"
                  maxLength={60}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="e.g. @alex.design · Jakarta"
                  className="memo-field-input"
                />
              </div>

              <button
                type="submit"
                className="memo-primary-btn font-mono"
                disabled={!name.trim()}
              >
                <span>OPEN LETTER PAPER</span>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          </div>
        )}

        {/* STAGE 2: WRITING (DESKTOP TYPEWRITER / MOBILE DIRECT PAPER) */}
        {stage === 'writing' && (
          <div className="memo-writing-stage">
            {/* Desktop Typewriter Back Layer */}
            <div className="typewriter-back-layer" aria-hidden="true">
              <svg viewBox="0 0 760 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="tw-svg">
                {/* Platen Knob Left & Right */}
                <rect x="28" y="42" width="32" height="36" rx="4" fill="#323D2E" />
                <rect x="700" y="42" width="32" height="36" rx="4" fill="#323D2E" />
                <rect x="60" y="52" width="640" height="16" rx="3" fill="#1E241C" />
                {/* Back Olive Chassis Hood */}
                <path
                  d="M90 66 C90 46 106 32 126 32 H634 C654 32 670 46 670 66 V120 H90 V66 Z"
                  fill="#4A5844"
                />
                {/* Roller Cylinder */}
                <rect x="128" y="46" width="504" height="28" rx="14" fill="#232921" />
                {/* Metal Paper Bail Bar */}
                <rect x="142" y="84" width="476" height="4" rx="2" fill="#D5D8D1" />
                <circle cx="240" cy="86" r="5" fill="#181A18" />
                <circle cx="520" cy="86" r="5" fill="#181A18" />
              </svg>
            </div>

            {/* Letter Paper Sheet (Positioned cleanly between typewriter back & front on desktop) */}
            <div
              className="memo-letter-paper"
              style={{ '--paper-feed': `-${paperFeedOffset}px` } as React.CSSProperties}
            >
              <div className="memo-paper-header font-mono">
                <span>ADVENTURE LOG // FIELD MEMO</span>
                <span>TO: TAKI</span>
              </div>

              <div className="memo-paper-to-from font-mono">
                <span>FROM: {name.toUpperCase()}</span>
                {handle && <span className="memo-paper-handle">{handle}</span>}
              </div>

              <label htmlFor="memo-letter-textarea" className="sr-only">
                Write your memo message
              </label>
              <textarea
                ref={textareaRef}
                id="memo-letter-textarea"
                className="memo-paper-textarea font-serif"
                placeholder="Type your note here..."
                maxLength={500}
                value={message}
                onChange={handleMessageChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.shiftKey) {
                    e.preventDefault();
                    if (message.trim()) {
                      runFoldAndPostboxSequence();
                    }
                  }
                }}
              />

              <div className="memo-paper-footer font-mono">
                <span className="memo-char-count">{message.length} / 500 CHARS</span>
                <button
                  type="button"
                  className="memo-send-btn font-mono"
                  disabled={!message.trim()}
                  onClick={runFoldAndPostboxSequence}
                  title="Send memo (Shift + Enter)"
                >
                  <span>SEND MEMO</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </div>

            {/* Desktop Typewriter Front Keys Layer */}
            <div
              className={`typewriter-front-layer ${activeKeyPulse ? 'is-typing' : ''}`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 760 190" fill="none" xmlns="http://www.w3.org/2000/svg" className="tw-svg">
                {/* Front Olive Body */}
                <path
                  d="M72 0 H688 L724 166 C726 178 716 188 704 188 H56 C44 188 34 178 36 166 L72 0 Z"
                  fill="#5B6E53"
                />
                {/* Inner Keybed Recess */}
                <rect x="92" y="34" width="576" height="132" rx="8" fill="#181A18" />
                {/* Embossed Brand Plate */}
                <rect x="308" y="10" width="144" height="16" rx="2" fill="#4A5844" />
                <text
                  x="380"
                  y="21"
                  textAnchor="middle"
                  fill="#F7F6F2"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="2"
                >
                  SELVAGANT · 04
                </text>

                {/* Keycaps Row 1 */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                  <g key={`r1-${i}`} className={i % 2 === 0 ? 'tw-key-even' : 'tw-key-odd'}>
                    <circle cx={140 + i * 52} cy="62" r="16" fill="#F7F6F2" stroke="#A3B59D" strokeWidth="2.5" />
                  </g>
                ))}
                {/* Keycaps Row 2 */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <g key={`r2-${i}`} className={i % 2 === 1 ? 'tw-key-even' : 'tw-key-odd'}>
                    <circle cx={166 + i * 52} cy="102" r="16" fill="#EFECE4" stroke="#A3B59D" strokeWidth="2.5" />
                  </g>
                ))}
                {/* Spacebar */}
                <rect
                  x="220"
                  y="134"
                  width="320"
                  height="20"
                  rx="6"
                  fill="#F7F6F2"
                  stroke="#A3B59D"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>
        )}

        {/* STAGE 3: FOLDING LETTER & POSTBOX DROP */}
        {stage === 'sending' && (
          <div className="memo-postbox-stage" aria-live="polite">
            <div className="postbox-assembly">
              {/* Back Postbox Layer */}
              <svg
                viewBox="0 0 380 280"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="postbox-back-svg"
                aria-hidden="true"
              >
                <rect x="30" y="24" width="320" height="236" rx="14" fill="#4A5844" />
                <rect x="52" y="46" width="276" height="44" rx="6" fill="#323D2E" />
                {/* Dark Slot Aperture */}
                <rect x="68" y="60" width="244" height="16" rx="4" fill="#0B0D0B" />
              </svg>

              {/* Slot Clip Container so the letter disappears cleanly inside the slot */}
              <div className="postbox-slot-clip">
                <div ref={letterPacketRef} className="folded-letter-packet">
                  <div className="folded-letter-flap" />
                  <span className="folded-letter-label font-mono">MEMO // {name.toUpperCase()}</span>
                </div>
              </div>

              {/* Front Lip Layer covering the bottom edge of the slot */}
              <svg
                viewBox="0 0 380 280"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="postbox-front-svg"
                aria-hidden="true"
              >
                <path
                  d="M30 76 H350 V246 C350 253.732 343.732 260 336 260 H44 C36.268 260 30 253.732 30 246 V76 Z"
                  fill="#4A5844"
                />
                <rect x="64" y="76" width="252" height="8" rx="2" fill="#5B6E53" />
                {/* Brass/Paper Plaque */}
                <rect x="115" y="132" width="150" height="44" rx="3" fill="#F7F6F2" />
                <text
                  x="190"
                  y="152"
                  textAnchor="middle"
                  fill="#181A18"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="1.5"
                >
                  TAKI POSTBOX
                </text>
                <text
                  x="190"
                  y="166"
                  textAnchor="middle"
                  fill="#4A5844"
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  WAYSTATION 04
                </text>
              </svg>

              <span ref={slotFlashRef} className="postbox-indicator-led" aria-hidden="true" />
            </div>

            <p className="postbox-sending-label font-mono">FOLDING &amp; DROPPING INTO POSTBOX...</p>
          </div>
        )}

        {/* STAGE 4: THANK YOU / STATUS */}
        {(stage === 'done' || stage === 'error') && (
          <div className="memo-result-card">
            {stage === 'done' ? (
              <>
                <span className="memo-result-badge is-success font-mono">
                  ✓ DELIVERED TO POSTBOX
                </span>
                <h3 className="memo-result-title font-display">
                  Thank you, <em className="font-serif">{name}.</em>
                </h3>
                <p className="memo-result-desc font-body">
                  Your memo has been safely dropped into Taki’s postbox. Once reviewed, it will be
                  taped onto the Adventure Log scrapbook wall.
                </p>
                <button
                  type="button"
                  className="memo-primary-btn font-mono"
                  onClick={handleResetAndClose}
                >
                  <span>← BACK TO ADVENTURE LOG</span>
                </button>
              </>
            ) : (
              <>
                <span className="memo-result-badge is-error font-mono">
                  ✕ DELIVERY FAILED
                </span>
                <h3 className="memo-result-title font-display">
                  Could not drop <em className="font-serif">memo.</em>
                </h3>
                <p className="memo-result-desc font-body">{errorMsg}</p>
                <div className="memo-result-actions">
                  <button
                    type="button"
                    className="memo-primary-btn font-mono"
                    onClick={runFoldAndPostboxSequence}
                  >
                    <span>RETRY SEND ↗</span>
                  </button>
                  <button
                    type="button"
                    className="memo-secondary-btn font-mono"
                    onClick={onClose}
                  >
                    <span>← BACK TO ADVENTURE LOG</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
