import React, { useEffect, useRef } from 'react';

interface CutPoint {
  x: number;
  y: number;
  width: number;
}

interface ScoreCut {
  points: CutPoint[];
  isActive: boolean;
  finishedAt: number | null;
}

interface MicroShaving {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  angle: number;
  spin: number;
  life: number;
  decay: number;
  isLight: boolean;
}

const PALETTE = {
  bg: '#F6F6F4',
  ink: '#141414',
  minorGrid: 'rgba(20, 20, 20, 0.055)',
  midGrid: 'rgba(20, 20, 20, 0.11)',
  majorGrid: 'rgba(20, 20, 20, 0.18)',
  guideLine: 'rgba(20, 20, 20, 0.20)',
  guideAccent: 'rgba(20, 20, 20, 0.42)',
  border: 'rgba(20, 20, 20, 0.72)',
  text: 'rgba(20, 20, 20, 0.68)',
  textMuted: 'rgba(20, 20, 20, 0.42)',
  cutShadow: 'rgba(20, 20, 20, 0.16)',
  cutCore: 'rgba(10, 10, 10, 0.92)',
  cutBevel: 'rgba(255, 255, 255, 0.95)',
  particleDark: 'rgba(18, 18, 18, 0.85)',
  particleLight: 'rgba(255, 255, 255, 0.90)',
  cursorLine: 'rgba(20, 20, 20, 0.55)',
  cursorStrong: 'rgba(20, 20, 20, 0.90)',
  badgeBg: 'rgba(246, 246, 244, 0.92)',
  badgeBorder: 'rgba(20, 20, 20, 0.75)',
  badgeText: '#141414',
} as const;

const MINOR_STEP = 10;
const MAJOR_STEP = 50;
const PX_PER_MM = 5;
const HEAL_DELAY_MS = 2600;
const HEAL_WAVE_SPREAD_MS = 3400;
const HEAL_SEGMENT_DURATION_MS = 2800;
const TOTAL_HEAL_MS = HEAL_DELAY_MS + HEAL_WAVE_SPREAD_MS + HEAL_SEGMENT_DURATION_MS;

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
}

function drawRulers(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  isSmall: boolean
) {
  ctx.save();
  ctx.strokeStyle = PALETTE.border;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `${isSmall ? '400 8px' : '500 9px'} "JetBrains Mono", monospace`;

  ctx.textAlign = 'center';
  let cmIndex = 0;
  for (let px = 0; px <= w; px += MINOR_STEP) {
    const sx = Math.round(x + px) + 0.5;
    const isMajor = px % MAJOR_STEP === 0;
    const isMid = px % (MAJOR_STEP / 2) === 0;
    const tick = isMajor ? 8 : isMid ? 5 : 3;

    ctx.beginPath();
    ctx.lineWidth = isMajor ? 1 : 0.7;
    ctx.moveTo(sx, y);
    ctx.lineTo(sx, y - tick);
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx, y + h + tick);
    ctx.stroke();

    if (isMajor) {
      if (!isSmall || cmIndex % 2 === 0) {
        ctx.textBaseline = 'bottom';
        ctx.fillText(String(cmIndex), sx, y - 10);
      }
      cmIndex++;
    }
  }

  let vIndex = 0;
  for (let py = 0; py <= h; py += MINOR_STEP) {
    const sy = Math.round(y + py) + 0.5;
    const isMajor = py % MAJOR_STEP === 0;
    const isMid = py % (MAJOR_STEP / 2) === 0;
    const tick = isMajor ? 8 : isMid ? 5 : 3;

    ctx.beginPath();
    ctx.lineWidth = isMajor ? 1 : 0.7;
    ctx.moveTo(x, sy);
    ctx.lineTo(x - tick, sy);
    ctx.moveTo(x + w, sy);
    ctx.lineTo(x + w + tick, sy);
    ctx.stroke();

    if (isMajor) {
      if (!isSmall || vIndex % 2 === 0) {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(vIndex), x - 11, sy);
      }
      vIndex++;
    }
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.font = '600 8px "JetBrains Mono", monospace';
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText('CM', x - 9, y - 9);
  ctx.restore();
}

function drawCornerCropMarks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const offset = 12;
  const arm = 10;
  ctx.save();
  ctx.strokeStyle = PALETTE.guideAccent;
  ctx.lineWidth = 1;

  const corners = [
    { cx: x, cy: y, sx: -1, sy: -1 },
    { cx: x + w, cy: y, sx: 1, sy: -1 },
    { cx: x, cy: y + h, sx: -1, sy: 1 },
    { cx: x + w, cy: y + h, sx: 1, sy: 1 },
  ];

  for (const c of corners) {
    ctx.beginPath();
    ctx.moveTo(c.cx + c.sx * offset, c.cy);
    ctx.lineTo(c.cx + c.sx * (offset + arm), c.cy);
    ctx.moveTo(c.cx, c.cy + c.sy * offset);
    ctx.lineTo(c.cx, c.cy + c.sy * (offset + arm));
    ctx.stroke();
  }
  ctx.restore();
}

function drawScoreLine(ctx: CanvasRenderingContext2D, cut: ScoreCut, now: number) {
  const pts = cut.points;
  if (pts.length < 2) return;

  const total = pts.length;
  const elapsedSinceFinish =
    !cut.isActive && cut.finishedAt !== null ? Math.max(0, now - cut.finishedAt) : 0;

  if (!cut.isActive && elapsedSinceFinish >= TOTAL_HEAL_MS) {
    return;
  }

  // Precompute normalized start-to-end healing progress [0..1] for each segment
  const segHeals = new Float32Array(total);
  if (!cut.isActive && cut.finishedAt !== null && elapsedSinceFinish > HEAL_DELAY_MS) {
    const denom = Math.max(1, total - 2);
    for (let i = 1; i < total; i++) {
      const u = (i - 1) / denom;
      const segStart = HEAL_DELAY_MS + u * HEAL_WAVE_SPREAD_MS;
      const rawT = Math.max(0, Math.min(1, (elapsedSinceFinish - segStart) / HEAL_SEGMENT_DURATION_MS));
      segHeals[i] = rawT * rawT * (3 - 2 * rawT);
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const strokeSmoothPass = (
    offsetX: number,
    offsetY: number,
    color: string,
    widthMult: number,
    baseAlpha: number,
    fadeSpeed = 1
  ) => {
    if (baseAlpha <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = color;

    for (let i = 1; i < total; i++) {
      const heal = segHeals[i];
      const segAlpha = Math.max(0, 1 - heal * fadeSpeed) * baseAlpha;
      if (segAlpha <= 0.01) continue;

      const p0 = pts[i - 1];
      const p1 = pts[i];

      const midX = (p0.x + p1.x) * 0.5;
      const midY = (p0.y + p1.y) * 0.5;
      const prevMidX = i === 1 ? p0.x : (pts[i - 2].x + p0.x) * 0.5;
      const prevMidY = i === 1 ? p0.y : (pts[i - 2].y + p0.y) * 0.5;

      let taper = 1;
      if (i < 4) taper *= 0.45 + (i / 4) * 0.55;
      if (!cut.isActive && i > total - 4) taper *= 0.45 + ((total - i) / 4) * 0.55;

      const widthScale = 1 - heal * 0.72;
      ctx.globalAlpha = segAlpha;
      ctx.lineWidth = Math.max(0.3, p1.width * widthScale * widthMult * taper);
      ctx.beginPath();
      ctx.moveTo(prevMidX + offsetX, prevMidY + offsetY);
      ctx.quadraticCurveTo(p0.x + offsetX, p0.y + offsetY, midX + offsetX, midY + offsetY);

      if (i === total - 1) {
        ctx.lineTo(p1.x + offsetX, p1.y + offsetY);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  strokeSmoothPass(-0.6, -0.6, PALETTE.cutShadow, 1.85, 0.55, 1);
  strokeSmoothPass(1.15, 1.15, PALETTE.cutBevel, 0.95, 1, 1.45);
  strokeSmoothPass(0, 0, PALETTE.cutCore, 0.85, 1, 1);

  ctx.restore();
}

/**
 * Interactive monochrome self-healing drafting Cutting Mat backdrop.
 * Click/touch & drag outside foreground UI controls scores temporary 3D lines that auto-heal.
 */
export const CuttingMatBackground: React.FC = () => {
  const matCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const matCanvas = matCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!matCanvas || !fxCanvas) return;

    const matCtx = matCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!matCtx || !fxCtx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let grainPattern: CanvasPattern | null = null;
    let rafId: number | null = null;

    const cuts: ScoreCut[] = [];
    const particles: MicroShaving[] = [];
    let activeCut: ScoreCut | null = null;
    let activePointerId: number | null = null;

    const pointer = {
      x: -200,
      y: -200,
      isDown: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      lengthPx: 0,
      angleDeg: 0,
    };

    const getGrainPattern = () => {
      if (grainPattern) return grainPattern;
      const size = 128;
      const tile = document.createElement('canvas');
      tile.width = size;
      tile.height = size;
      const tctx = tile.getContext('2d');
      if (!tctx) return null;
      const img = tctx.createImageData(size, size);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = Math.floor(Math.random() * 8);
      }
      tctx.putImageData(img, 0, 0);
      grainPattern = matCtx.createPattern(tile, 'repeat');
      return grainPattern;
    };

    const renderStaticMat = () => {
      const W = width;
      const H = height;
      const isSmall = W < 640;
      const margin = isSmall ? 26 : 42;
      const innerX = margin;
      const innerY = margin;
      const innerW = Math.max(100, W - margin * 2);
      const innerH = Math.max(100, H - margin * 2);
      const stepMid = MAJOR_STEP / 2;

      matCtx.fillStyle = PALETTE.bg;
      matCtx.fillRect(0, 0, W, H);

      const grain = getGrainPattern();
      if (grain) {
        matCtx.fillStyle = grain;
        matCtx.fillRect(0, 0, W, H);
      }

      matCtx.save();
      matCtx.beginPath();
      matCtx.rect(innerX, innerY, innerW, innerH);
      matCtx.clip();

      // Minor grid (10px)
      matCtx.beginPath();
      matCtx.strokeStyle = PALETTE.minorGrid;
      matCtx.lineWidth = 0.75;
      for (let x = innerX + MINOR_STEP; x < innerX + innerW; x += MINOR_STEP) {
        if ((x - innerX) % MAJOR_STEP === 0) continue;
        const sx = Math.round(x) + 0.5;
        matCtx.moveTo(sx, innerY);
        matCtx.lineTo(sx, innerY + innerH);
      }
      for (let y = innerY + MINOR_STEP; y < innerY + innerH; y += MINOR_STEP) {
        if ((y - innerY) % MAJOR_STEP === 0) continue;
        const sy = Math.round(y) + 0.5;
        matCtx.moveTo(innerX, sy);
        matCtx.lineTo(innerX + innerW, sy);
      }
      matCtx.stroke();

      // Midpoint dashed guides (25px)
      matCtx.save();
      matCtx.beginPath();
      matCtx.strokeStyle = PALETTE.midGrid;
      matCtx.lineWidth = 0.75;
      matCtx.setLineDash([2, 4]);
      for (let x = innerX + stepMid; x < innerX + innerW; x += MAJOR_STEP) {
        const sx = Math.round(x) + 0.5;
        matCtx.moveTo(sx, innerY);
        matCtx.lineTo(sx, innerY + innerH);
      }
      for (let y = innerY + stepMid; y < innerY + innerH; y += MAJOR_STEP) {
        const sy = Math.round(y) + 0.5;
        matCtx.moveTo(innerX, sy);
        matCtx.lineTo(innerX + innerW, sy);
      }
      matCtx.stroke();
      matCtx.restore();

      // Major grid (50px)
      matCtx.beginPath();
      matCtx.strokeStyle = PALETTE.majorGrid;
      matCtx.lineWidth = 1;
      for (let x = innerX; x <= innerX + innerW; x += MAJOR_STEP) {
        const sx = Math.round(x) + 0.5;
        matCtx.moveTo(sx, innerY);
        matCtx.lineTo(sx, innerY + innerH);
      }
      for (let y = innerY; y <= innerY + innerH; y += MAJOR_STEP) {
        const sy = Math.round(y) + 0.5;
        matCtx.moveTo(innerX, sy);
        matCtx.lineTo(innerX + innerW, sy);
      }
      matCtx.stroke();

      const rawCx = innerX + innerW / 2;
      const rawCy = innerY + innerH / 2;
      const cx = innerX + Math.round((rawCx - innerX) / MAJOR_STEP) * MAJOR_STEP;
      const cy = innerY + Math.round((rawCy - innerY) / MAJOR_STEP) * MAJOR_STEP;
      const diagReach = Math.hypot(W, H);

      // Center datum axes
      matCtx.save();
      matCtx.strokeStyle = PALETTE.guideAccent;
      matCtx.lineWidth = 0.9;
      matCtx.setLineDash([14, 5, 3, 5]);
      matCtx.beginPath();
      matCtx.moveTo(innerX, cy + 0.5);
      matCtx.lineTo(innerX + innerW, cy + 0.5);
      matCtx.moveTo(cx + 0.5, innerY);
      matCtx.lineTo(cx + 0.5, innerY + innerH);
      matCtx.stroke();
      matCtx.restore();

      // 30 / 45 / 60 degree guides
      const guideAngles = [30, 45, 60, 120, 135, 150];
      matCtx.save();
      matCtx.strokeStyle = PALETTE.guideLine;
      matCtx.lineWidth = 0.85;
      matCtx.font = '500 9px "JetBrains Mono", monospace';
      matCtx.fillStyle = PALETTE.textMuted;
      matCtx.textAlign = 'center';
      matCtx.textBaseline = 'middle';

      const labelRadius = Math.min(innerW, innerH) * (isSmall ? 0.34 : 0.38);
      for (const deg of guideAngles) {
        const rad = (deg * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = Math.sin(rad);

        matCtx.beginPath();
        matCtx.setLineDash(deg === 45 || deg === 135 ? [] : [6, 5]);
        matCtx.moveTo(cx - dx * diagReach, cy - dy * diagReach);
        matCtx.lineTo(cx + dx * diagReach, cy + dy * diagReach);
        matCtx.stroke();

        const lx = cx + Math.cos(-rad) * labelRadius;
        const ly = cy + Math.sin(-rad) * labelRadius;
        if (
          lx > innerX + 30 &&
          lx < innerX + innerW - 30 &&
          ly > innerY + 25 &&
          ly < innerY + innerH - 25
        ) {
          matCtx.save();
          matCtx.translate(lx, ly);
          const displayDeg = deg <= 90 ? deg : 180 - deg;
          matCtx.fillStyle = PALETTE.bg;
          matCtx.fillRect(-13, -6, 26, 12);
          matCtx.fillStyle = PALETTE.text;
          matCtx.fillText(`${displayDeg}°`, 0, 0.5);
          matCtx.restore();
        }
      }
      matCtx.restore();

      // Protractor arc
      const protractorR = Math.min(innerW, innerH) * (isSmall ? 0.28 : 0.3);
      if (protractorR > 60) {
        matCtx.save();
        matCtx.strokeStyle = PALETTE.guideLine;
        matCtx.lineWidth = 0.9;

        matCtx.beginPath();
        matCtx.arc(cx, cy, protractorR, Math.PI, 0, false);
        matCtx.stroke();

        matCtx.beginPath();
        matCtx.setLineDash([3, 4]);
        matCtx.arc(cx, cy, protractorR - 10, Math.PI, 0, false);
        matCtx.stroke();
        matCtx.setLineDash([]);

        matCtx.font = '400 8px "JetBrains Mono", monospace';
        matCtx.fillStyle = PALETTE.textMuted;
        matCtx.textAlign = 'center';
        matCtx.textBaseline = 'middle';

        for (let deg = 0; deg <= 180; deg += 5) {
          const rad = -((deg * Math.PI) / 180);
          const isMajorDeg = deg % 30 === 0;
          const isMidDeg = deg % 15 === 0;
          const tickLen = isMajorDeg ? 10 : isMidDeg ? 6 : 3.5;

          const x1 = cx + Math.cos(rad) * protractorR;
          const y1 = cy + Math.sin(rad) * protractorR;
          const x2 = cx + Math.cos(rad) * (protractorR - tickLen);
          const y2 = cy + Math.sin(rad) * (protractorR - tickLen);

          matCtx.beginPath();
          matCtx.moveTo(x1, y1);
          matCtx.lineTo(x2, y2);
          matCtx.stroke();

          if (isMajorDeg && deg > 0 && deg < 180) {
            const tx = cx + Math.cos(rad) * (protractorR + 12);
            const ty = cy + Math.sin(rad) * (protractorR + 12);
            matCtx.fillText(`${deg}°`, tx, ty);
          }
        }
        matCtx.restore();
      }

      // Concentric radius templates
      const tplX = innerX + Math.round((innerW * 0.78) / MAJOR_STEP) * MAJOR_STEP;
      const tplY = innerY + Math.round((innerH * 0.26) / MAJOR_STEP) * MAJOR_STEP;
      const radii = isSmall ? [20, 40, 60] : [25, 50, 75, 100];

      if (
        tplX - radii[radii.length - 1] > innerX + 20 &&
        tplY + radii[radii.length - 1] < innerY + innerH - 40
      ) {
        matCtx.save();
        matCtx.strokeStyle = PALETTE.guideLine;
        matCtx.lineWidth = 0.85;
        matCtx.font = '400 8px "JetBrains Mono", monospace';
        matCtx.fillStyle = PALETTE.textMuted;

        radii.forEach((r, idx) => {
          matCtx.beginPath();
          matCtx.setLineDash(idx % 2 === 1 ? [4, 4] : []);
          matCtx.arc(tplX, tplY, r, 0, Math.PI * 2);
          matCtx.stroke();

          const rx = tplX + Math.cos(-Math.PI / 4) * r;
          const ry = tplY + Math.sin(-Math.PI / 4) * r;
          matCtx.fillText(`R${Math.round(r / PX_PER_MM)}`, rx + 3, ry - 3);
        });

        matCtx.setLineDash([]);
        drawCrosshair(matCtx, tplX, tplY, 7, PALETTE.guideAccent);
        matCtx.restore();
      }

      // Registration crosshairs
      matCtx.save();
      for (
        let x = innerX + MAJOR_STEP * 2;
        x < innerX + innerW - MAJOR_STEP;
        x += MAJOR_STEP * 3
      ) {
        for (
          let y = innerY + MAJOR_STEP * 2;
          y < innerY + innerH - MAJOR_STEP;
          y += MAJOR_STEP * 3
        ) {
          drawCrosshair(matCtx, x + 0.5, y + 0.5, 4, PALETTE.guideAccent);
        }
      }
      matCtx.restore();

      matCtx.restore();

      // Outer drafting frame border
      matCtx.save();
      matCtx.strokeStyle = PALETTE.border;
      matCtx.lineWidth = 1.25;
      matCtx.strokeRect(
        Math.round(innerX) + 0.5,
        Math.round(innerY) + 0.5,
        Math.round(innerW),
        Math.round(innerH)
      );
      matCtx.restore();

      drawRulers(matCtx, innerX, innerY, innerW, innerH, isSmall);
      drawCornerCropMarks(matCtx, innerX, innerY, innerW, innerH);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      for (const canvas of [matCanvas, fxCanvas]) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      matCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderStaticMat();
    };

    const spawnShavings = (x: number, y: number, dx: number, dy: number, velocity: number) => {
      const count = velocity > 1.4 ? 2 : 1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      for (let i = 0; i < count; i++) {
        if (particles.length > 90) break;
        const side = Math.random() > 0.5 ? 1 : -1;
        const speed = 0.4 + Math.random() * 1.4 + Math.min(velocity * 0.6, 1.5);

        particles.push({
          x: x + (Math.random() - 0.5) * 2,
          y: y + (Math.random() - 0.5) * 2,
          vx: nx * side * speed + (dx / len) * (Math.random() * 0.5),
          vy: ny * side * speed + (dy / len) * (Math.random() * 0.5),
          length: 1.8 + Math.random() * 3.2,
          angle: Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.2,
          spin: (Math.random() - 0.5) * 0.25,
          life: 1.0,
          decay: 0.032 + Math.random() * 0.035,
          isLight: Math.random() > 0.45,
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;

      const target = e.target as Element | null;
      if (target?.closest('.admin-login-card, a, button, input, textarea')) {
        return;
      }

      activePointerId = e.pointerId;
      const now = performance.now();
      const x = e.clientX;
      const y = e.clientY;

      pointer.isDown = true;
      pointer.x = x;
      pointer.y = y;
      pointer.startX = x;
      pointer.startY = y;
      pointer.lastX = x;
      pointer.lastY = y;
      pointer.lastTime = now;
      pointer.lengthPx = 0;
      pointer.angleDeg = 0;

      activeCut = {
        points: [{ x, y, width: 0.75 }],
        isActive: true,
        finishedAt: null,
      };
      cuts.push(activeCut);
    };

    const onPointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      pointer.x = x;
      pointer.y = y;

      if (!pointer.isDown || !activeCut || e.pointerId !== activePointerId) {
        return;
      }

      const dx = x - pointer.lastX;
      const dy = y - pointer.lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 2.2) return;

      const now = performance.now();
      const dt = Math.max(now - pointer.lastTime, 1);
      const velocity = dist / dt;

      const targetWidth = Math.max(0.75, Math.min(2.1, 1.85 - velocity * 0.42));
      const prevWidth = activeCut.points[activeCut.points.length - 1].width;
      const smoothedWidth = prevWidth * 0.65 + targetWidth * 0.35;

      // Subdivide long segments so the start-to-end self-healing wave glides smoothly
      const steps = Math.max(1, Math.ceil(dist / 8));
      for (let s = 1; s <= steps; s++) {
        const frac = s / steps;
        activeCut.points.push({
          x: pointer.lastX + dx * frac,
          y: pointer.lastY + dy * frac,
          width: prevWidth + (smoothedWidth - prevWidth) * frac,
        });
      }

      pointer.lengthPx += dist;
      const totalDx = x - pointer.startX;
      const totalDy = y - pointer.startY;
      let deg = (Math.atan2(-totalDy, totalDx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      pointer.angleDeg = deg;

      if (dist > 3.5) {
        spawnShavings(x, y, dx, dy, velocity);
      }

      pointer.lastX = x;
      pointer.lastY = y;
      pointer.lastTime = now;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activePointerId) return;
      activePointerId = null;
      pointer.isDown = false;

      if (activeCut) {
        activeCut.isActive = false;
        activeCut.finishedAt = performance.now();

        if (activeCut.points.length < 2) {
          cuts.pop();
        } else {
          const pts = activeCut.points;
          pts[pts.length - 1].width = Math.min(pts[pts.length - 1].width, 0.55);
        }
        activeCut = null;
      }
    };

    const renderFX = (now: number) => {
      // Remove cuts only after the tip has completely finished healing
      for (let i = cuts.length - 1; i >= 0; i--) {
        const cut = cuts[i];
        if (cut.isActive || cut.finishedAt === null) continue;
        if (now - cut.finishedAt >= TOTAL_HEAL_MS) {
          cuts.splice(i, 1);
        }
      }

      // Update micro-shaving particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.91;
        pt.vy *= 0.91;
        pt.angle += pt.spin;
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          particles.splice(i, 1);
        }
      }

      fxCtx.clearRect(0, 0, width, height);

      for (const cut of cuts) {
        drawScoreLine(fxCtx, cut, now);
      }

      if (particles.length > 0) {
        fxCtx.save();
        fxCtx.lineCap = 'round';
        for (const pt of particles) {
          fxCtx.globalAlpha = Math.max(0, pt.life);
          fxCtx.strokeStyle = pt.isLight ? PALETTE.particleLight : PALETTE.particleDark;
          fxCtx.lineWidth = 1.1;
          const hx = Math.cos(pt.angle) * pt.length * 0.5;
          const hy = Math.sin(pt.angle) * pt.length * 0.5;
          fxCtx.beginPath();
          fxCtx.moveTo(pt.x - hx, pt.y - hy);
          fxCtx.lineTo(pt.x + hx, pt.y + hy);
          fxCtx.stroke();
        }
        fxCtx.restore();
      }

      // While dragging: subtle chord vector + live millimeter/angle telemetry
      if (pointer.isDown && pointer.lengthPx > 4) {
        const { x, y, startX, startY, lengthPx, angleDeg } = pointer;
        fxCtx.save();
        fxCtx.strokeStyle = PALETTE.cursorLine;
        fxCtx.lineWidth = 0.85;
        fxCtx.setLineDash([3, 4]);
        fxCtx.beginPath();
        fxCtx.moveTo(startX, startY);
        fxCtx.lineTo(x, y);
        fxCtx.stroke();
        fxCtx.setLineDash([]);

        fxCtx.strokeStyle = PALETTE.cursorStrong;
        fxCtx.strokeRect(startX - 2.5, startY - 2.5, 5, 5);

        const xMm = Math.round(x / PX_PER_MM);
        const yMm = Math.round(y / PX_PER_MM);
        const lenMm = (lengthPx / PX_PER_MM).toFixed(1);
        const ang = angleDeg.toFixed(1);
        const text = `X:${xMm} Y:${yMm} // L:${lenMm}mm // ${ang}°`;

        fxCtx.font = '500 10px "JetBrains Mono", monospace';
        const textW = fxCtx.measureText(text).width;
        const padX = 7;
        const boxW = textW + padX * 2;
        const boxH = 20;

        let bx = x + 16;
        let by = y - 28;
        if (bx + boxW > width - 12) bx = x - boxW - 16;
        if (by < 12) by = y + 18;

        fxCtx.fillStyle = PALETTE.badgeBg;
        fxCtx.fillRect(bx, by, boxW, boxH);
        fxCtx.strokeStyle = PALETTE.badgeBorder;
        fxCtx.lineWidth = 1;
        fxCtx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, boxW, boxH);

        fxCtx.fillStyle = PALETTE.badgeText;
        fxCtx.textAlign = 'left';
        fxCtx.textBaseline = 'middle';
        fxCtx.fillText(text, bx + padX, by + boxH / 2 + 0.5);
        fxCtx.restore();
      }
    };

    resize();

    if (!prefersReducedMotion) {
      const tick = (now: number) => {
        renderFX(now);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    window.addEventListener('resize', resize);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return (
    <div className="cutting-mat-stage" aria-hidden="true">
      <canvas ref={matCanvasRef} className="cutting-mat-layer" />
      <canvas ref={fxCanvasRef} className="cutting-mat-layer" />
    </div>
  );
};
