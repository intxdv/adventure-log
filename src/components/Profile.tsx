import React, { lazy, Suspense, useEffect, useState } from 'react';
import './Profile.css';

const ResumeModal = lazy(() =>
  import('./ResumeModal').then((m) => ({ default: m.ResumeModal }))
);

export const Profile: React.FC = () => {
  const [hasImageError, setHasImageError] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  // Idle-prefetch ResumeModal chunk so opening the modal has zero network wait
  useEffect(() => {
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const prefetch = () => {
      void import('./ResumeModal');
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(prefetch, { timeout: 2500 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Helper untuk membungkus tiap kata dalam span agar animasi GSAP entrance tetap berjalan halus
  const renderWords = (text: string) => {
    const words = text.split(' ');
    return words.map((word, idx) => (
      <span key={idx} className="about-word">
        {idx < words.length - 1 ? `${word} ` : word}
      </span>
    ));
  };

  return (
    <section
      id="profile"
      className="about-section is-nocturne"
      aria-labelledby="about-heading"
    >
      <div className="about-container about-grid">
        {/* Kolom Kiri: Kartu Foto Portrait Bersih (Dagu Putih Polaroid Tanpa Teks) */}
        <div className="field-card-wrapper">
          <figure
            id="field-zine-card-elem"
            className="field-zine-card"
            aria-label="Portrait: Syafiq Abiyyu Taqi (Taki)"
          >
            <div className="field-zine-frame">
              <div className="field-zine-img-viewport">
                {!hasImageError ? (
                  <img
                    id="field-zine-portrait-img"
                    src="/images/taki-portrait.webp"
                    alt="Syafiq Abiyyu Taqi (Taki)"
                    className="field-zine-img"
                    width={1080}
                    height={1080}
                    loading="eager"
                    decoding="async"
                    onError={() => setHasImageError(true)}
                  />
                ) : (
                  <div className="field-dossier-fallback">
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--color-ink)' }}>
                      TAKI
                    </div>
                    <div className="font-mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-olive)', marginTop: '4px' }}>
                      Syafiq Abiyyu Taqi
                    </div>
                  </div>
                )}
              </div>

              {/* Selvagant Emblem Logo in Top-Right Corner */}
              <div
                className="field-zine-logo-badge"
                aria-label="Selvagant Logo Emblem"
              >
                <img
                  src="/logo/Logo SVG/Logo-white.svg"
                  alt="Selvagant Logo Emblem"
                  className="field-zine-logo-img"
                  width={72}
                  height={42}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              {/* In-Photo Identity Stamp on bottom-left sleeve */}
              <div className="field-photo-identity-stamp" aria-hidden="true">
                <span className="field-photo-callname font-display">TAKI</span>
                <span className="field-photo-fullname font-mono">Syafiq Abiyyu Taqi</span>
              </div>
            </div>
          </figure>
        </div>

        {/* Kolom Kanan: Bio Editorial Humanized (No em-dashes, no AI puffery) */}
        <article className={`about-article ${isBioExpanded ? 'is-bio-expanded' : ''}`}>
          <header>
            <div className="about-kicker font-mono">
              <span className="about-kicker-tag">[ 01 // PROFILE ]</span>
            </div>
            
            <h2 id="about-heading" className="about-headline font-display">
              {renderWords("Software Developer & Builder.")}
            </h2>
          </header>

          <p className="about-lead">
            {renderWords(
              "I build fullstack applications, practical tools, and mobile software. Most of what I make starts with a real problem: an offline feed calculator for rural dairy farmers, campus facility reporting with Elysia REST APIs, real-time computer vision fatigue screening, or an in-editor EPUB previewer I built because checking webnovel translation layouts one by one got annoying."
            )}
          </p>

          <div className="about-body-collapse">
            <div className="about-body-collapse-inner">
              <p className="about-body">
                {renderWords(
                  "I like connecting clean client-side interfaces with reliable backends, integrating applied AI models into everyday workflows, and keeping code simple so the tool just works."
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="about-bio-toggle font-mono"
            onClick={() => setIsBioExpanded((prev) => !prev)}
            aria-expanded={isBioExpanded}
          >
            <span>{isBioExpanded ? 'HIDE FULL BIO' : 'READ FULL BIO'}</span>
            <span className={`about-bio-toggle-arrow ${isBioExpanded ? 'is-expanded' : ''}`} aria-hidden="true">↓</span>
          </button>

          <div className="about-actions">
            <button
              type="button"
              className="about-field-brief-btn font-mono cursor-target"
              onClick={() => setIsProfileModalOpen(true)}
              aria-label="Open full Resume and Profile Dossier"
              title="Open full Resume and Profile Dossier"
            >
              <span>[ RESUME ]</span>
              <span className="about-btn-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </article>
      </div>

      {/* Profile & Resume Modal */}
      {isProfileModalOpen && (
        <Suspense fallback={null}>
          <ResumeModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
          />
        </Suspense>
      )}
    </section>
  );
};
