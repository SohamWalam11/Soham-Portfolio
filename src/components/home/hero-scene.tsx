"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#1f3dff", "#f2492e", "#ffb800", "#14b35c", "#ff5fb4", "#19b5e8"];
const GRID = 9; // pixel size and snap grid, in CSS px
const LIFE = 2600; // ms a pixel stays before it has fully faded

type Px = { x: number; y: number; vx: number; vy: number; c: string; born: number; falls: boolean };

/**
 * Hero background: a slack line across the top with a small rover riding it. The rover drives
 * toward the pointer and its LIDAR sheds coloured pixels; moving the pointer leaves a trail of
 * grid-snapped pixels that fade out. Static (no pixels, rover parked) with reduced motion.
 */
export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const roverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const rover = roverRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = true;
    let x = 0, target = 0, lastSpin = 0, wheel = 0;
    const pixels: Px[] = [];

    // The line: a gentle sag from left to right, with the rover's y read off it.
    const lineY = (px: number) => {
      const t = px / w;
      return h * 0.17 + t * 14 + Math.sin(t * Math.PI) * 10;
    };

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!x) x = target = w * 0.74;
      draw(performance.now());
    }

    function spawnTrail(px: number, py: number) {
      const sx = Math.round(px / GRID) * GRID, sy = Math.round(py / GRID) * GRID;
      if (pixels.length && pixels[pixels.length - 1].x === sx && pixels[pixels.length - 1].y === sy) return;
      pixels.push({ x: sx, y: sy, vx: 0, vy: 0, c: COLORS[(Math.random() * COLORS.length) | 0], born: performance.now(), falls: false });
    }

    function draw(t: number) {
      ctx.clearRect(0, 0, w, h);
      // Line
      ctx.strokeStyle = "#0e0e0e";
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 16) (px ? ctx.lineTo : ctx.moveTo).call(ctx, px, lineY(px));
      ctx.stroke();
      ctx.globalAlpha = 1;
      // Pixels
      for (let i = pixels.length - 1; i >= 0; i--) {
        const p = pixels[i];
        const age = (t - p.born) / LIFE;
        if (age >= 1) {
          pixels.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = age < 0.7 ? 1 : 1 - (age - 0.7) / 0.3;
        ctx.fillStyle = p.c;
        const s = GRID - 2;
        ctx.fillRect(Math.round(p.x / GRID) * GRID - s / 2, Math.round(p.y / GRID) * GRID - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }

    function frame(t: number) {
      const dx = target - x;
      x += dx * 0.035;
      wheel += dx * 0.035 * 0.12;
      const y = lineY(x);
      const ahead = lineY(x + 10);
      const tilt = Math.atan2(ahead - y, 10) * (180 / Math.PI);
      rover.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
      rover.style.setProperty("--wheel", `${wheel}rad`);
      // LIDAR sheds pixels that drift down and away, more when the rover moves.
      if (t - lastSpin > (Math.abs(dx) > 4 ? 40 : 160)) {
        lastSpin = t;
        const a = Math.random() * Math.PI - Math.PI; // upper half-turn
        pixels.push({ x: x + Math.cos(a) * 18, y: y - 46, vx: (Math.random() - 0.5) * 1.6 - Math.sign(dx) * 0.6, vy: 0.6 + Math.random() * 1.2, c: COLORS[(Math.random() * COLORS.length) | 0], born: t, falls: true });
      }
      for (const p of pixels) if (p.falls) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy *= 0.995;
      }
      draw(t);
      raf = visible ? requestAnimationFrame(frame) : 0;
    }

    function onMove(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      if (py < 0 || py > h) return;
      target = Math.max(40, Math.min(w - 40, px));
      if (!reduced) spawnTrail(px, py);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduced) raf = requestAnimationFrame(frame);
    });
    if (reduced) {
      const y = lineY(x);
      rover.style.transform = `translate(${x}px, ${y}px)`;
    } else {
      io.observe(canvas);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div ref={roverRef} className="absolute top-0 left-0 will-change-transform">
        <Rover />
      </div>
    </div>
  );
}

/** The rover, drawn from primitives; its origin is the middle of its wheel base (it sits on the line). */
function Rover() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="-translate-x-1/2 -translate-y-full overflow-visible">
      {/* mast + lidar */}
      <rect x="45" y="22" width="6" height="30" fill="#0e0e0e" />
      <rect x="34" y="8" width="28" height="16" rx="8" fill="#1f3dff" />
      <g className="origin-[48px_16px] animate-[spin_1.6s_linear_infinite] motion-reduce:animate-none">
        <rect x="47" y="13" width="17" height="6" rx="3" fill="#ff5fb4" />
      </g>
      {/* body with a face */}
      <rect x="14" y="48" width="68" height="30" rx="8" fill="#f2492e" />
      <circle cx="38" cy="61" r="3" fill="#0e0e0e" />
      <circle cx="58" cy="61" r="3" fill="#0e0e0e" />
      <path d="M43 68 q5 4 10 0" stroke="#0e0e0e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* wheels */}
      {[28, 68].map((cx) => (
        <g key={cx} style={{ transform: "rotate(var(--wheel, 0rad))", transformOrigin: `${cx}px 84px` }}>
          <circle cx={cx} cy="84" r="12" fill="#0e0e0e" />
          <rect x={cx - 1.5} y="74" width="3" height="20" fill="#ffb800" />
        </g>
      ))}
    </svg>
  );
}
