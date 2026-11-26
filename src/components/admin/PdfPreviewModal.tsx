import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { sanitizeExternalUrl } from '../../data/resume';
import type { ResumeData, ResumePdfMode } from '../../types';
import { AtsResumeSheet } from '../AtsResumePrint';

export interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ isOpen, onClose, data }) => {
  const safeCustomPdfUrl = sanitizeExternalUrl(data.links.customPdfUrl, true);
  const [viewMode, setViewMode] = useState<ResumePdfMode>(() =>
    data.links.pdfMode === 'custom-url' && safeCustomPdfUrl ? 'custom-url' : 'ats-print'
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeMode: ResumePdfMode =
    viewMode === 'custom-url' && safeCustomPdfUrl ? 'custom-url' : 'ats-print';

  return createPortal(
    <div
      className="dossier-modal-backdrop is-stacked"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-modal-title"
    >
      <div className="dossier-modal-container archive-modal-wide hairline-box">
        <div className="dossier-modal-top font-mono">
          <div className="dossier-modal-header-meta">
            <span id="pdf-preview-modal-title" className="dossier-index-badge">
              [ PDF PREVIEW // A4 ]
            </span>
            <span className="dossier-meta-sep">//</span>
            <span className="dossier-meta-tag">
              {activeMode === 'ats-print' ? 'LIVE ATS SHEET' : 'CUSTOM PDF FILE'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="dossier-close-btn font-mono"
            aria-label="Close PDF preview modal"
          >
            <span className="dossier-close-text">CLOSE [ESC]</span>
            <span className="dossier-close-icon" aria-hidden="true">
              ✕
            </span>
          </button>
        </div>

        {safeCustomPdfUrl && (
          <div className="re-pdf-preview-tabs font-mono" role="tablist" aria-label="PDF preview mode">
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'ats-print'}
              className={`re-pdf-tab-btn ${activeMode === 'ats-print' ? 'active' : ''}`}
              onClick={() => setViewMode('ats-print')}
            >
              LIVE ATS SHEET (A4)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'custom-url'}
              className={`re-pdf-tab-btn ${activeMode === 'custom-url' ? 'active' : ''}`}
              onClick={() => setViewMode('custom-url')}
            >
              CUSTOM PDF ({data.links.customPdfUrl})
            </button>
          </div>
        )}

        <div className="dossier-modal-body re-pdf-stage">
          {activeMode === 'ats-print' ? (
            <div className="re-pdf-paper">
              <AtsResumeSheet data={data} />
            </div>
          ) : (
            <div className="re-pdf-iframe-wrap">
              <iframe
                src={safeCustomPdfUrl}
                title="Custom Resume PDF Preview"
                className="re-pdf-iframe"
              />
            </div>
          )}
        </div>

        <div className="dossier-modal-footer font-mono">
          <div className="dossier-footer-links centered">
            {activeMode === 'ats-print' ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="dossier-action-btn primary"
              >
                <span aria-hidden="true">⤓</span>
                <span>PRINT / SAVE AS PDF</span>
              </button>
            ) : (
              <a
                href={safeCustomPdfUrl}
                download={data.links.pdfFileName || 'Resume.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                className="dossier-action-btn primary"
              >
                <span aria-hidden="true">⤓</span>
                <span>DOWNLOAD CUSTOM PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="dossier-action-btn secondary"
            >
              <span>CLOSE [ESC]</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
