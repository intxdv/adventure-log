import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

export interface PdfCanvasViewerProps {
  pdfBytes: Uint8Array | null;
  maxPageWidth?: number;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  pdfBytes,
  maxPageWidth = 760,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pagesHostRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(560);
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [pageCount, setPageCount] = useState<number>(0);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const nextWidth = Math.max(260, el.clientWidth - 24);
      setContainerWidth(nextWidth);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pdfBytes || pdfBytes.byteLength === 0) return;

    let cancelled = false;
    // Pass a copy because pdf.js transfers the underlying ArrayBuffer to its worker
    const dataCopy = new Uint8Array(pdfBytes);
    const loadingTask = pdfjsLib.getDocument({ data: dataCopy });

    loadingTask.promise
      .then(async (pdfDoc) => {
        if (cancelled) return;
        const total = pdfDoc.numPages;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const targetCssWidth = Math.min(containerWidth, maxPageWidth) * zoomMultiplier;
        const renderedCanvases: HTMLCanvasElement[] = [];

        for (let pageNum = 1; pageNum <= total; pageNum++) {
          if (cancelled) return;
          const page = await pdfDoc.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const cssScale = targetCssWidth / unscaledViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const canvas = document.createElement('canvas');
          canvas.className = 're-pdf-canvas-page';
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${Math.floor(unscaledViewport.width * cssScale)}px`;
          canvas.style.height = `${Math.floor(unscaledViewport.height * cssScale)}px`;

          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvas, canvasContext: ctx, viewport: renderViewport }).promise;
          renderedCanvases.push(canvas);
        }

        if (cancelled) return;
        if (pagesHostRef.current) {
          pagesHostRef.current.replaceChildren(...renderedCanvases);
        }
        setPageCount(total);
        setRenderError(null);
        setIsInitialLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setRenderError(err instanceof Error ? err.message : 'Unable to render PDF pages.');
        setIsInitialLoading(false);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy();
    };
  }, [pdfBytes, containerWidth, zoomMultiplier, maxPageWidth]);

  return (
    <div className="re-pdf-viewer" ref={stageRef}>
      <div className="re-pdf-viewer-meta font-mono">
        <span className="re-pdf-page-pill">
          {pageCount > 0 ? `A4 // ${pageCount} ${pageCount === 1 ? 'PAGE' : 'PAGES'}` : 'RENDERING...'}
        </span>
        <div className="re-pdf-zoom-controls">
          <button
            type="button"
            className="re-pdf-zoom-btn"
            onClick={() => setZoomMultiplier((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
            aria-label="Zoom out PDF"
            title="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            className="re-pdf-zoom-btn is-fit"
            onClick={() => setZoomMultiplier(1)}
            title="Reset zoom to fit width"
          >
            {Math.round(zoomMultiplier * 100)}%
          </button>
          <button
            type="button"
            className="re-pdf-zoom-btn"
            onClick={() => setZoomMultiplier((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
            aria-label="Zoom in PDF"
            title="Zoom in"
          >
            +
          </button>
        </div>
      </div>

      {renderError ? (
        <div className="re-status-banner is-error font-mono">{renderError}</div>
      ) : (
        <>
          {isInitialLoading && (
            <div className="admin-empty font-mono">RENDERING EXACT .PDF PREVIEW...</div>
          )}
          <div ref={pagesHostRef} className="re-pdf-pages-stack" />
        </>
      )}
    </div>
  );
};
