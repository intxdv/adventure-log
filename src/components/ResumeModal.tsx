import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { sanitizeExternalUrl } from '../data/resume';
import { fetchResume, getCachedResumeSnapshot } from '../lib/firebase';
import type { ResumeData, ResumeEntry } from '../types';
import { AtsResumePrint } from './AtsResumePrint';

export interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  previewData?: ResumeData;
}

const renderCvEntries = (entries: ResumeEntry[]) =>
  entries.map((entry) => (
    <div key={entry.id} className="dossier-cv-entry">
      <div className="dossier-cv-row">
        <span className="dossier-cv-title">{entry.title}</span>
        {entry.location && <span className="dossier-cv-meta">{entry.location}</span>}
      </div>
      {(entry.subtitle || entry.period) && (
        <div className="dossier-cv-row">
          <span className="dossier-cv-subtitle">{entry.subtitle}</span>
          {entry.period && <span className="dossier-cv-meta">{entry.period}</span>}
        </div>
      )}
      {entry.bullets.filter((b) => b.trim()).length > 0 && (
        <ul className="dossier-cv-bullets">
          {entry.bullets
            .filter((b) => b.trim())
            .map((bullet, idx) => (
              <li key={idx} className="dossier-cv-bullet">
                <span className="dossier-cv-bullet-marker" aria-hidden="true">
                  ✦
                </span>
                <span>{bullet}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  ));

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose, previewData }) => {
  const [liveResume, setLiveResume] = useState<ResumeData>(() => getCachedResumeSnapshot());

  useEffect(() => {
    if (!isOpen || previewData) return;

    let cancelled = false;
    fetchResume().then((res) => {
      if (!cancelled) {
        setLiveResume(res.data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, previewData]);

  // Prevent background scroll and handle Escape key without touching html/body overflow (which breaks sticky positioning)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const preventBackgroundScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.dossier-modal-body')) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', preventBackgroundScroll, { passive: false });
    window.addEventListener('touchmove', preventBackgroundScroll, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', preventBackgroundScroll);
      window.removeEventListener('touchmove', preventBackgroundScroll);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const data = previewData ?? liveResume;
  const safeCustomPdfUrl = sanitizeExternalUrl(data.links.customPdfUrl, true);
  const safeGithubUrl = sanitizeExternalUrl(data.links.githubUrl);
  const safeLinkedinUrl = sanitizeExternalUrl(data.links.linkedinUrl);
  const cleanEmail = data.links.email.replace(/[\r\n\s]+/g, '');
  const useAtsPrint = data.links.pdfMode === 'ats-print' || !safeCustomPdfUrl;

  return (
    <>
      {!previewData && <AtsResumePrint data={data} />}
      {createPortal(
        <div
          className="dossier-modal-backdrop is-stacked"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => {
            if (e.target === e.currentTarget) e.preventDefault();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-dossier-title"
        >
          <div className="dossier-modal-container hairline-box">
            {/* Modal Top Bar */}
            <div className="dossier-modal-top font-mono">
              <div className="dossier-modal-header-meta">
                <span className="dossier-index-badge">[ 01 // RESUME ]</span>
                <span className="dossier-meta-sep">//</span>
                <span className="dossier-meta-tag">
                  {previewData ? 'LIVE DRAFT PREVIEW' : 'CURRICULUM VITAE & FIELD DOSSIER'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="dossier-close-btn font-mono"
                aria-label="Close profile dossier modal"
                title="Close profile dossier (Esc)"
              >
                <span className="dossier-close-text">CLOSE [ESC]</span>
                <span className="dossier-close-icon" aria-hidden="true">
                  ✕
                </span>
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="dossier-modal-body">
              <div className="dossier-modal-content">
                <div className="dossier-title-block">
                  <h3 id="profile-dossier-title" className="dossier-title profile-dossier-main-title font-display">
                    {data.headline}
                  </h3>
                </div>

                {/* Architectural Spec Strip */}
                {data.specStrip.length > 0 && (
                  <div className="dossier-spec-strip font-mono">
                    {data.specStrip.map((spec) => (
                      <div key={spec.id} className="dossier-spec-item">
                        <span className="dossier-spec-label">{spec.label}</span>
                        <span className="dossier-spec-val">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Section 1: Professional Summary */}
                {data.summary.trim() && (
                  <div className="dossier-section">
                    <h4 className="dossier-section-title font-mono">
                      <span className="dossier-sec-num">[01]</span> PROFESSIONAL SUMMARY
                    </h4>
                    <p className="profile-dossier-p">{data.summary}</p>
                  </div>
                )}

                {/* Section 2: Education */}
                {data.education.length > 0 && (
                  <div className="dossier-section">
                    <h4 className="dossier-section-title font-mono">
                      <span className="dossier-sec-num">[02]</span> EDUCATION
                    </h4>
                    {renderCvEntries(data.education)}
                  </div>
                )}

                {/* Section 3: Work Experience */}
                {data.experience.length > 0 && (
                  <div className="dossier-section">
                    <h4 className="dossier-section-title font-mono">
                      <span className="dossier-sec-num">[03]</span> EXPERIENCE
                    </h4>
                    {renderCvEntries(data.experience)}
                  </div>
                )}

                {/* Section 4: Selected Projects */}
                {data.projects.length > 0 && (
                  <div className="dossier-section">
                    <h4 className="dossier-section-title font-mono">
                      <span className="dossier-sec-num">[04]</span> SELECTED PROJECTS
                    </h4>
                    {renderCvEntries(data.projects)}
                  </div>
                )}

                {/* Section 5: Technical Skills */}
                {data.skills.length > 0 && (
                  <div className="dossier-section">
                    <h4 className="dossier-section-title font-mono">
                      <span className="dossier-sec-num">[05]</span> TECHNICAL SKILLS &amp; CAPABILITIES
                    </h4>
                    <ul className="dossier-cv-bullets font-mono" style={{ fontSize: '0.8rem' }}>
                      {data.skills.map((group) => (
                        <li key={group.id} className="dossier-cv-bullet">
                          <span className="dossier-cv-bullet-marker" aria-hidden="true">
                            ✦
                          </span>
                          <div>
                            <strong>{group.category}:</strong> {group.items}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="dossier-modal-footer font-mono">
              <div className="dossier-footer-links centered">
                {useAtsPrint ? (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="dossier-action-btn primary"
                    title="Save or print Live ATS Resume as PDF"
                  >
                    <span aria-hidden="true">⤓</span>
                    <span>DOWNLOAD PDF</span>
                  </button>
                ) : (
                  <a
                    href={safeCustomPdfUrl}
                    download={data.links.pdfFileName || 'Resume.pdf'}
                    target={safeCustomPdfUrl.startsWith('http') ? '_blank' : undefined}
                    rel={safeCustomPdfUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="dossier-action-btn primary"
                    title="Download Resume as PDF"
                  >
                    <span aria-hidden="true">⤓</span>
                    <span>DOWNLOAD PDF</span>
                  </a>
                )}

                {cleanEmail && (
                  <a
                    href={`mailto:${cleanEmail}`}
                    className="dossier-action-btn secondary"
                    title={`Send email to ${cleanEmail}`}
                  >
                    <span>EMAIL</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {safeGithubUrl && (
                  <a
                    href={safeGithubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dossier-action-btn secondary"
                    title="Open GitHub Profile"
                  >
                    <span>GITHUB</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {safeLinkedinUrl && (
                  <a
                    href={safeLinkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dossier-action-btn secondary"
                    title="Open LinkedIn Profile"
                  >
                    <span>LINKEDIN</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                <button
                  type="button"
                  className="dossier-action-btn secondary dossier-footer-close-btn"
                  onClick={onClose}
                  title="Close modal (Esc)"
                >
                  <span>CLOSE [ESC]</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
