"use client";

import { useEffect, useRef } from "react";
import { gridSearch, obstacleGrid, type Cell, type Point } from "@/lib/planners";

const CELL = 18;

/**
 * A faint grid behind the whole page with a robot that wanders between random goals using A*.
 * The content column covers the middle, so it only shows in the side margins of wide screens.
 * Off below lg, when the user prefers reduced motion, and while the tab is hidden.
 */
export function AmbientRobot() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cols = 0, rows = 0, raf = 0;
    let blocked = new Uint8Array(0);
    let robot: Point = { x: 2.5, y: 2.5 };
    let route: Point[] = [];
    const trail: Point[] = [];
    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

    function layout() {
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = innerWidth * dpr;
      canvas!.height = innerHeight * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(innerWidth / CELL);
      rows = Math.ceil(innerHeight / CELL);
      blocked = obstacleGrid(cols, rows, 0.08);
      robot = { x: 2.5, y: 2.5 };
      blocked[2 * cols + 2] = 0;
      route = [];
    }

    // Goals are picked in the side margins, where the robot is actually visible.
    function newGoal(): Cell {
      const content = document.querySelector<HTMLElement>("[data-content-column]");
      const r = content?.getBoundingClientRect();
      for (let i = 0; i < 50; i++) {
        const x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows);
        const px = x * CELL;
        const inMargin = !r || px < r.left - CELL || px > r.right + CELL;
        if (inMargin && !blocked[y * cols + x]) return { x, y };
      }
      return { x: 1, y: 1 };
    }

    function draw() {
      ctx!.clearRect(0, 0, innerWidth, innerHeight);
      ctx!.fillStyle = css("--edge");
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2;
          if (blocked[y * cols + x]) ctx!.fillRect(px - 3, py - 3, 6, 6);
          else ctx!.fillRect(px - 0.6, py - 0.6, 1.2, 1.2);
        }
      ctx!.strokeStyle = css("--accent");
      ctx!.globalAlpha = 0.35;
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      trail.forEach((p, i) => (i ? ctx!.lineTo(p.x * CELL, p.y * CELL) : ctx!.moveTo(p.x * CELL, p.y * CELL)));
      ctx!.stroke();
      ctx!.globalAlpha = 1;
      ctx!.fillStyle = css("--muted-foreground");
      ctx!.beginPath();
      ctx!.arc(robot.x * CELL, robot.y * CELL, 3.5, 0, Math.PI * 2);
      ctx!.fill();
    }

    let last = 0;
    function tick(t: number) {
      // About 30 fps is plenty for a background decoration.
      if (t - last < 33) {
        raf = requestAnimationFrame(tick);
        return;
      }
      last = t;
      if (route.length < 2) {
        const start = { x: Math.floor(robot.x), y: Math.floor(robot.y) };
        route = gridSearch(cols, rows, blocked, start, newGoal(), "astar").path.map((c) => ({ x: c.x + 0.5, y: c.y + 0.5 }));
      }
      if (route.length > 1) {
        const next = route[1];
        const dx = next.x - robot.x, dy = next.y - robot.y;
        const d = Math.hypot(dx, dy);
        const speed = 0.12;
        if (d <= speed) {
          robot = next;
          route.shift();
        } else robot = { x: robot.x + (dx / d) * speed, y: robot.y + (dy / d) * speed };
        trail.push(robot);
        if (trail.length > 160) trail.shift();
      }
      draw();
      raf = requestAnimationFrame(tick);
    }

    const mq = window.matchMedia("(min-width: 1024px)");
    function start() {
      cancelAnimationFrame(raf);
      if (!mq.matches || document.hidden) {
        ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    layout();
    start();
    const onResize = () => {
      layout();
      start();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    mq.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      mq.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden size-full opacity-60 lg:block print:hidden" />;
}
