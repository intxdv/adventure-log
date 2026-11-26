import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

export interface PdfCanvasViewerProps {
  pdfBytes: Uint8Array | null;
  maxPageWidth?: number;
}

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.5;

function clampZoom(value: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  pdfBytes,
  maxPageWidth = 760,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pagesHostRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(560);
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [settledZoom, setSettledZoom] = useState<number>(1);
  const [pageCount, setPageCount] = useState<number>(0);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const measure = () => {
      const nextWidth = Math.max(260, Math.floor(el.clientWidth - 28));
      setContainerWidth((prev) => (Math.abs(prev - nextWidth) > 2 ? nextWidth : prev));
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Support Ctrl/Cmd + Wheel and trackpad pinch gestures for smooth zoom without zooming the whole browser
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();

      const factor = Math.exp(-e.deltaY * 0.0028);
      setZoomMultiplier((prev) => clampZoom(prev * factor));
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  // Debounce HiDPI re-rasterization while updating CSS dimensions smoothly
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledZoom(zoomMultiplier);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [zoomMultiplier]);

  // Immediately scale existing canvases proportionally during rapid zoom gestures
  useEffect(() => {
    const host = pagesHostRef.current;
    if (!host) return;
    const baseFitWidth = Math.min(containerWidth, maxPageWidth);
    const canvases = host.querySelectorAll<HTMLCanvasElement>('.re-pdf-canvas-page');
    canvases.forEach((canvas) => {
      const ratio = Number(canvas.dataset.aspectRatio || '1.4142');
      const cssW = Math.floor(baseFitWidth * zoomMultiplier);
      const cssH = Math.floor(cssW * ratio);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    });
  }, [zoomMultiplier, containerWidth, maxPageWidth]);

  useEffect(() => {
    if (!pdfBytes || pdfBytes.byteLength === 0) return;

    let cancelled = false;
    const dataCopy = new Uint8Array(pdfBytes);
    const loadingTask = pdfjsLib.getDocument({ data: dataCopy });

    loadingTask.promise
      .then(async (pdfDoc) => {
        if (cancelled) return;
        const total = pdfDoc.numPages;
        // Exact integer 2x (or devicePixelRatio on HiDPI) avoids fractional raster aliasing
        const dpr = window.devicePixelRatio || 1;
        const outputScale = dpr >= 2 ? dpr : 2;
        const targetCssWidth = Math.floor(Math.min(containerWidth, maxPageWidth) * settledZoom);
        const renderedCanvases: HTMLCanvasElement[] = [];

        for (let pageNum = 1; pageNum <= total; pageNum++) {
          if (cancelled) return;
          const page = await pdfDoc.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const aspectRatio = unscaledViewport.height / unscaledViewport.width;
          const cssScale = targetCssWidth / unscaledViewport.width;
          const cssW = Math.floor(unscaledViewport.width * cssScale);
          const cssH = Math.floor(unscaledViewport.height * cssScale);
          const renderViewport = page.getViewport({ scale: cssScale * outputScale });

          const canvas = document.createElement('canvas');
          canvas.className = 're-pdf-canvas-page';
          canvas.dataset.aspectRatio = String(aspectRatio);
          canvas.width = Math.round(cssW * outputScale);
          canvas.height = Math.round(cssH * outputScale);
          canvas.style.width = `${cssW}px`;
          canvas.style.height = `${cssH}px`;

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
  }, [pdfBytes, containerWidth, settledZoom, maxPageWidth]);

  return (
    <div className="re-pdf-viewer">
      <div className="re-pdf-viewer-meta font-mono">
        <span className="re-pdf-page-pill">
          {pageCount > 0 ? `A4 // ${pageCount} ${pageCount === 1 ? 'PAGE' : 'PAGES'}` : 'RENDERING...'}
        </span>
        <span className="re-pdf-zoom-hint">CTRL + SCROLL / PINCH</span>
        <div className="re-pdf-zoom-controls">
          <button
            type="button"
            className="re-pdf-zoom-btn"
            onClick={() => setZoomMultiplier((z) => clampZoom(z - 0.15))}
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
            onClick={() => setZoomMultiplier((z) => clampZoom(z + 0.15))}
            aria-label="Zoom in PDF"
            title="Zoom in"
          >
            +
          </button>
        </div>
      </div>

      <div className="re-pdf-scroll-viewport" ref={viewportRef}>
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
    </div>
  );
};
