"use client";

import { useEffect, useRef } from "react";

/**
 * Living ASCII portrait for the home cover. The photo (public/portrait.jpg) is sampled into a grid of
 * monospace cells at runtime, its plain wall background is removed with a flood fill from the edges,
 * and each cell is drawn as a character whose density follows the photo's brightness.
 *
 * Motion: cells reveal top-down, the figure breathes, the eyes blink, a few glyphs shimmer, the
 * pointer pushes cells aside and scrambles them, and a click sends a ripple. Reduced motion gets one
 * still frame. Runs at ~30 fps and only while on screen.
 */

const SRC = "/portrait.jpg";
const RAMP = " .,:-=+*#%@";
/** Eye centres in portrait.jpg, as fractions of width and height (for blinking). */
const EYES: [number, number][] = [
  [0.32, 0.356],
  [0.595, 0.352],
];
const FRAME_MS = 1000 / 30;
const POINTER_RADIUS = 90;
const RIPPLE_SPEED = 420;
const RIPPLE_LIFE = 1.3;

type Grid = {
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  font: string;
  /** Character density per cell for light and dark themes, 0..1; -1 marks background. */
  light: Float32Array;
  dark: Float32Array;
  /** Seconds after start when each cell appears. */
  delay: Float32Array;
  /** Cells that close when the eyes blink. */
  eye: Uint8Array;
};

function buildGrid(img: HTMLImageElement, w: number, h: number, fontFamily: string, ctx: CanvasRenderingContext2D): Grid {
  const fontPx = Math.max(6, Math.min(9, Math.round(h / 95)));
  const font = `${fontPx}px ${fontFamily}`;
  ctx.font = font;
  const cw = ctx.measureText("M").width;
  const ch = fontPx;
  const cols = Math.max(8, Math.floor(w / cw));
  const rows = Math.max(8, Math.floor(h / ch));

  // One sample per cell.
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const octx = off.getContext("2d", { willReadFrequently: true })!;
  // Fit the photo inside the box without stretching (cells are not square), anchored bottom-centre.
  const aspect = img.naturalWidth / img.naturalHeight;
  const drawW = Math.min(w, h * aspect);
  const drawH = drawW / aspect;
  octx.drawImage(img, (w - drawW) / 2 / cw, (h - drawH) / ch, drawW / cw, drawH / ch);
  const px = octx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const lum = new Float32Array(n);
  const isBgColour = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = px[i * 4] / 255;
    const g = px[i * 4 + 1] / 255;
    const b = px[i * 4 + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // Outside the photo (transparent) counts as background too.
    isBgColour[i] = px[i * 4 + 3] < 128 || (lum[i] > 0.58 && (max - min) / (max || 1) < 0.22) ? 1 : 0;
  }

  // Flood fill the light wall from the top edge and the upper sides (the shirt reaches the bottom corners).
  const bg = new Uint8Array(n);
  const queue: number[] = [];
  const seed = (i: number) => {
    if (!bg[i] && isBgColour[i]) {
      bg[i] = 1;
      queue.push(i);
    }
  };
  for (let x = 0; x < cols; x++) seed(x);
  for (let y = 0; y < rows * 0.8; y++) {
    seed(y * cols);
    seed(y * cols + cols - 1);
  }
  while (queue.length) {
    const i = queue.pop()!;
    const x = i % cols;
    if (x > 0) seed(i - 1);
    if (x < cols - 1) seed(i + 1);
    if (i >= cols) seed(i - cols);
    if (i < n - cols) seed(i + cols);
  }

  // Local contrast (unsharp mask over a 5x5 box) so eyes, nose and mouth survive the coarse grid.
  const sharp = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i % cols;
    const y = Math.floor(i / cols);
    let sum = 0;
    let count = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
        sum += lum[yy * cols + xx];
        count++;
      }
    }
    sharp[i] = lum[i] + 2 * (lum[i] - sum / count);
  }
  lum.set(sharp);

  // Stretch contrast over the figure only.
  const fg = Array.from(lum).filter((_, i) => !bg[i]).sort((a, b) => a - b);
  const lo = fg[Math.floor(fg.length * 0.02)] ?? 0;
  const hi = fg[Math.floor(fg.length * 0.98)] ?? 1;

  const light = new Float32Array(n);
  const dark = new Float32Array(n);
  const delay = new Float32Array(n);
  const eye = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = i % cols;
    const y = Math.floor(i / cols);
    delay[i] = 0.2 + (y / rows) * 0.7 + Math.random() * 0.45;
    if (bg[i]) {
      light[i] = dark[i] = -1;
      continue;
    }
    const s = Math.min(1, Math.max(0, (lum[i] - lo) / (hi - lo || 1)));
    light[i] = Math.max(0.12, Math.pow(1 - s, 0.55));
    dark[i] = Math.max(0.12, Math.pow(s, 0.9));
    for (const [ex, ey] of EYES) {
      const dx = (x / cols - ex) / 0.075;
      const dy = (y / rows - ey) / 0.022;
      if (dx * dx + dy * dy < 1) eye[i] = 1;
    }
  }
  return { cols, rows, cw, ch, font, light, dark, delay, eye };
}

export function AsciiPortrait({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let grid: Grid | null = null;
    let img: HTMLImageElement | null = null;
    let w = 0;
    let h = 0;
    let fg = "#000";
    let accent = "#3b82f6";
    let isDark = false;
    let start = 0;
    let raf = 0;
    let last = 0;
    let visible = false;
    let nextBlink = 2.5;
    const pointer = { x: 0, y: 0, active: false };
    const ripples: { x: number; y: number; t0: number }[] = [];

    const readTheme = () => {
      const cs = getComputedStyle(canvas);
      fg = cs.color;
      accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || accent;
      isDark = document.documentElement.classList.contains("dark");
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img) grid = buildGrid(img, w, h, getComputedStyle(canvas).fontFamily, ctx);
    };

    const draw = (now: number) => {
      if (!grid) return;
      const t = reduced ? 99 : (now - start) / 1000;
      const { cols, rows, cw, ch, font, delay, eye } = grid;
      const dens = isDark ? grid.dark : grid.light;
      const blinking = !reduced && t > nextBlink && t < nextBlink + 0.14;
      if (!reduced && t > nextBlink + 0.14) nextBlink = t + 2.5 + Math.random() * 3.5;
      const breath = reduced ? 0 : Math.sin(t * 1.6) * 1.1;
      while (ripples.length && t - ripples[0].t0 > RIPPLE_LIFE) ripples.shift();

      ctx.clearRect(0, 0, w, h);
      ctx.font = font;
      ctx.textBaseline = "top";
      const ox = (w - cols * cw) / 2;
      const oy = h - rows * ch;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const d = dens[i];
          if (d < 0 || t < delay[i]) continue;
          let px = ox + x * cw;
          let py = oy + y * ch - breath * (0.25 + 0.75 * (y / rows));
          let glyph = RAMP[Math.max(1, Math.round(d * (RAMP.length - 1)))];
          let hot = t < delay[i] + 0.22; // just revealed

          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy) || 1;
            if (dist < POINTER_RADIUS) {
              const f = (1 - dist / POINTER_RADIUS) ** 2;
              px += (dx / dist) * 10 * f;
              py += (dy / dist) * 10 * f;
              if (f > 0.2) hot = true;
              if (f > 0.45 && Math.random() < 0.3) glyph = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];
            }
          }
          for (const r of ripples) {
            const age = t - r.t0;
            const dx = px - r.x;
            const dy = py - r.y;
            const dist = Math.hypot(dx, dy) || 1;
            const off = Math.abs(dist - age * RIPPLE_SPEED);
            if (off < 28) {
              const f = (1 - off / 28) * (1 - age / RIPPLE_LIFE);
              px += (dx / dist) * 7 * f;
              py += (dy / dist) * 7 * f;
              if (f > 0.3) hot = true;
            }
          }
          if (hot && t < delay[i] + 0.22) glyph = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];
          if (blinking && eye[i]) glyph = "-";
          else if (!reduced && Math.random() < 0.003) glyph = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];

          ctx.globalAlpha = hot ? 1 : 0.3 + 0.7 * d;
          ctx.fillStyle = hot ? accent : fg;
          ctx.fillText(glyph, px, py);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now);
    };
    const play = () => {
      cancelAnimationFrame(raf);
      if (visible && !reduced && !document.hidden) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t0: (performance.now() - start) / 1000 });
    };

    const ro = new ResizeObserver(() => {
      layout();
      if (reduced) draw(0);
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      play();
    });
    const themeObserver = new MutationObserver(() => {
      readTheme();
      if (reduced) draw(0);
    });
    const onVisibility = () => play();

    const image = new Image();
    image.src = SRC;
    let cancelled = false;
    Promise.all([image.decode(), document.fonts.ready]).then(() => {
      if (cancelled) return;
      img = image;
      readTheme();
      layout();
      start = performance.now();
      ro.observe(canvas);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-accent", "data-contrast"] });
      if (reduced) {
        draw(0);
        return;
      }
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("click", onClick);
      document.addEventListener("visibilitychange", onVisibility);
      io.observe(canvas);
    }, () => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`font-mono text-foreground ${className}`} />;
}
