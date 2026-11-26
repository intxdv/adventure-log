import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { sanitizeExternalUrl } from '../../data/resume';
import { buildResumePdfBlob, downloadResumePdf } from '../../lib/resumePdf';
import type { ResumeData, ResumePdfMode } from '../../types';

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

  const activeMode: ResumePdfMode =
    viewMode === 'custom-url' && safeCustomPdfUrl ? 'custom-url' : 'ats-print';

  const iframeSrc = activeMode === 'ats-print' ? generatedPdfUrl : safeCustomPdfUrl;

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
              [ PDF PREVIEW // LIVE BINARY ]
            </span>
            <span className="dossier-meta-sep">//</span>
            <span className="dossier-meta-tag">
              {activeMode === 'ats-print'
                ? 'EXACT GENERATED .PDF FROM CURRENT DRAFT'
                : 'CUSTOM STATIC PDF'}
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
              GENERATED LIVE PDF (EXACT DOWNLOAD)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'custom-url'}
              className={`re-pdf-tab-btn ${activeMode === 'custom-url' ? 'active' : ''}`}
              onClick={() => setViewMode('custom-url')}
            >
              CUSTOM FILE ({data.links.customPdfUrl})
            </button>
          </div>
        )}

        <div className="dossier-modal-body re-pdf-stage">
          {activeMode === 'ats-print' && pdfError ? (
            <div className="re-status-banner is-error font-mono">{pdfError}</div>
          ) : iframeSrc ? (
            <div className="re-pdf-iframe-wrap">
              <iframe
                src={iframeSrc}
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
            {activeMode === 'ats-print' ? (
              <button
                type="button"
                onClick={() => downloadResumePdf(data)}
                className="dossier-action-btn primary"
              >
                <span aria-hidden="true">⤓</span>
                <span>DOWNLOAD THIS PDF</span>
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
