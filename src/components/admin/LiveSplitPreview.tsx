import React, { useEffect, useRef, useState } from 'react';
import { buildResumePdfBlob, downloadResumePdf } from '../../lib/resumePdf';
import type { ResumeData } from '../../types';
import { ResumeDossierBody } from '../ResumeModal';

export type LivePaneMode = 'pdf' | 'modal';

export interface LiveSplitPreviewProps {
  data: ResumeData;
  onExpandModal: () => void;
  onExpandPdf: () => void;
}

const SPLIT_MEDIA_QUERY = '(min-width: 1280px)';

export const LiveSplitPreview: React.FC<LiveSplitPreviewProps> = ({
  data,
  onExpandModal,
  onExpandPdf,
}) => {
  const [mode, setMode] = useState<LivePaneMode>('pdf');
  const [isWideViewport, setIsWideViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(SPLIT_MEDIA_QUERY).matches : false
  );
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const activeUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(SPLIT_MEDIA_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsWideViewport(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isWideViewport || mode !== 'pdf') return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      buildResumePdfBlob(data)
        .then(({ blob }) => {
          if (cancelled) return;
          const nextUrl = URL.createObjectURL(blob);
          const prevUrl = activeUrlRef.current;
          activeUrlRef.current = nextUrl;
          setPdfUrl(nextUrl);
          setPdfError(null);
          if (prevUrl) {
            URL.revokeObjectURL(prevUrl);
          }
        })
        .catch((err) => {
          if (cancelled) return;
          setPdfError(err instanceof Error ? err.message : 'Failed to generate live PDF.');
        });
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [data, isWideViewport, mode]);

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
    };
  }, []);

  if (!isWideViewport) {
    return null;
  }

  return (
    <aside className="re-live-pane" aria-label="Live resume preview">
      <div className="re-live-pane-bar font-mono">
        <div className="re-live-tabs" role="tablist" aria-label="Live preview mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pdf'}
            className={`re-live-tab-btn ${mode === 'pdf' ? 'active' : ''}`}
            onClick={() => setMode('pdf')}
          >
            LIVE PDF
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'modal'}
            className={`re-live-tab-btn ${mode === 'modal' ? 'active' : ''}`}
            onClick={() => setMode('modal')}
          >
            LIVE MODAL
          </button>
        </div>

        <div className="re-live-pane-actions">
          <button
            type="button"
            className="re-live-mini-btn"
            onClick={() => downloadResumePdf(data)}
            title="Download current live PDF"
          >
            ⤓ .PDF
          </button>
          <button
            type="button"
            className="re-live-mini-btn"
            onClick={mode === 'pdf' ? onExpandPdf : onExpandModal}
            title="Open larger preview modal"
          >
            EXPAND ↗
          </button>
        </div>
      </div>

      <div className="re-live-pane-body">
        {mode === 'pdf' ? (
          pdfError ? (
            <div className="re-status-banner is-error font-mono">{pdfError}</div>
          ) : pdfUrl ? (
            <iframe
              src={pdfUrl}
              title="Live Resume PDF Preview"
              className="re-live-pdf-iframe"
            />
          ) : (
            <div className="admin-empty font-mono">RENDERING LIVE .PDF...</div>
          )
        ) : (
          <div className="re-live-modal-sheet">
            <ResumeDossierBody data={data} />
          </div>
        )}
      </div>
    </aside>
  );
};
