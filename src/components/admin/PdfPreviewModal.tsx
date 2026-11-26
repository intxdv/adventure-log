import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { buildResumePdfBlob, downloadResumePdf } from '../../lib/resumePdf';
import type { ResumeData } from '../../types';

export interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ isOpen, onClose, data }) => {
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    let createdUrl: string | null = null;

    buildResumePdfBlob(data)
      .then(({ blob }) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setGeneratedPdfUrl(createdUrl);
        setPdfError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setPdfError(err instanceof Error ? err.message : 'Failed to render PDF preview.');
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [isOpen, data]);

  if (!isOpen || typeof document === 'undefined') return null;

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
              [ PDF PREVIEW // LIVE .PDF ]
            </span>
            <span className="dossier-meta-sep">//</span>
            <span className="dossier-meta-tag">EXACT GENERATED DOWNLOADABLE FILE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="dossier-close-btn font-mono"
            aria-label="Close PDF preview modal"
            title="Close PDF preview (Esc)"
          >
            <span className="dossier-close-text">CLOSE [ESC]</span>
            <span className="dossier-close-icon" aria-hidden="true">
              ✕
            </span>
          </button>
        </div>

        <div className="dossier-modal-body re-pdf-stage">
          {pdfError ? (
            <div className="re-status-banner is-error font-mono">{pdfError}</div>
          ) : generatedPdfUrl ? (
            <div className="re-pdf-iframe-wrap">
              <iframe
                src={generatedPdfUrl}
                title="Resume PDF Preview"
                className="re-pdf-iframe"
              />
            </div>
          ) : (
            <div className="admin-empty font-mono">RENDERING EXACT .PDF PREVIEW...</div>
          )}
        </div>

        <div className="dossier-modal-footer font-mono">
          <div className="dossier-footer-links centered">
            <button
              type="button"
              onClick={() => downloadResumePdf(data)}
              className="dossier-action-btn primary"
            >
              <span aria-hidden="true">⤓</span>
              <span>DOWNLOAD THIS PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="dossier-action-btn secondary dossier-footer-close-btn"
              title="Close modal"
            >
              <span>CLOSE</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
