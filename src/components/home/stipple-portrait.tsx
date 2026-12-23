"use client";

import { useEffect, useRef } from "react";

type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; blue: boolean };

/**
 * A photo redrawn as stippled dots: darker areas get more dots, the light background drops out.
 * Dots in the shirt area are blue. Dots scatter away from the pointer and spring back.
 * Draws once and stays still with reduced motion.
 */
export function StipplePortrait({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let raf = 0, w = 0, h = 0, settled = true;
    const pointer = { x: -1e4, y: -1e4 };
    const img = new Image();
    img.src = src;

    function build() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Sample the photo at a small size.
      const sw = 140, sh = Math.round((sw * img.height) / img.width);
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d", { willReadFrequently: true })!;
      octx.drawImage(img, 0, 0, sw, sh);
      const data = octx.getImageData(0, 0, sw, sh).data;
      const scale = Math.min(w / sw, h / sh);
      const ox = (w - sw * scale) / 2, oy = (h - sh * scale) / 2;
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      dots = [];
      const tries = Math.round(w * h * 0.55);
      for (let i = 0; i < tries; i++) {
        const sx = rand() * sw, sy = rand() * sh;
        const k = ((sy | 0) * sw + (sx | 0)) * 4;
        const lum = (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
        // Background is ~0.85 luminance: map it to zero, then boost contrast.
        const dark = Math.max(0, Math.min(1, (0.74 - lum) / 0.58)) ** 1.2;
        // Fade dots out toward the edges so the bust dissolves (bottom especially).
        const edge = Math.min(1, (1 - sy / sh) * 4) * Math.min(1, sx / (sw * 0.08), (sw - sx) / (sw * 0.08));
        if (rand() < dark * edge) {
          const x = ox + sx * scale, y = oy + sy * scale;
          const bluish = data[k + 2] > data[k] + 18 && sy > sh * 0.66;
          dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, blue: bluish });
        }
      }
      paint();
    }

    function paint() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0e0e0e";
      for (const d of dots) if (!d.blue) ctx.fillRect(d.x, d.y, 1.25, 1.25);
      ctx.fillStyle = "#1f3dff";
      for (const d of dots) if (d.blue) ctx.fillRect(d.x, d.y, 1.35, 1.35);
    }

    function frame() {
      settled = true;
      for (const d of dots) {
        const dx = d.x - pointer.x, dy = d.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 3600) {
          const f = (1 - Math.sqrt(dist2) / 60) * 1.8;
          const inv = 1 / (Math.sqrt(dist2) || 1);
          d.vx += dx * inv * f;
          d.vy += dy * inv * f;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.06) * 0.82;
        d.vy = (d.vy + (d.hy - d.y) * 0.06) * 0.82;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02) settled = false;
      }
      paint();
      raf = settled ? 0 : requestAnimationFrame(frame);
    }

    const kick = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(frame);
    };
    function onMove(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      kick();
    }
    function onLeave() {
      pointer.x = pointer.y = -1e4;
      kick();
    }

    let ro: ResizeObserver | undefined;
    img.onload = () => {
      build();
      ro = new ResizeObserver(build);
      ro.observe(canvas);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [src]);

  return <canvas ref={canvasRef} role="img" aria-label={alt} className={className} />;
}
