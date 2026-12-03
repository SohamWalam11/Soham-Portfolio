"use client";

import { useEffect, useRef, useState } from "react";
import { IntroOverlay } from "@/components/intro-overlay";
import { gridSearch, obstacleGrid, rrt, type Cell, type GridAlgo, type Point } from "@/lib/planners";

const CELL = 14;
type Mode = GridAlgo | "rrt";
const MODES: { id: Mode; label: string }[] = [
  { id: "astar", label: "A*" },
  { id: "dijkstra", label: "Dijkstra" },
  { id: "bfs", label: "BFS" },
  { id: "rrt", label: "RRT" },
];

/**
 * Cover band: a robot plans a path to wherever the cursor is, using A*, Dijkstra, BFS or RRT.
 * Explored cells (or RRT's tree) are drawn faintly so the planners can be compared. Click to add
 * or remove walls. Static when the user prefers reduced motion.
 */
export function RobotCover({ intro }: { intro?: { name: string; title: string } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("astar");
  const [stats, setStats] = useState("");
  const modeRef = useRef<Mode>("astar");
  const replanRef = useRef<() => void>(() => {});

  useEffect(() => {
    modeRef.current = mode;
    replanRef.current();
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0, rows = 0;
    let blocked = new Uint8Array(0);
    let robot: Point = { x: 1.5, y: 1.5 };
    let goal: Cell = { x: 2, y: 2 };
    let route: Point[] = [];
    let visited: number[] = [];
    let tree: [Point, Point][] = [];
    let raf = 0;
    let pending = 0; // coalesces cursor-driven replans to one per frame

    const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const cellOf = (p: Point): Cell => ({ x: Math.floor(p.x), y: Math.floor(p.y) });

    function replan() {
      const start = cellOf(robot);
      const m = modeRef.current;
      if (m === "rrt") {
        const r = rrt(cols, rows, blocked, start, goal);
        tree = r.edges;
        visited = [];
        route = r.path;
        setStats(`${r.edges.length + 1} tree nodes · ${r.path.length ? `path ${pathLength(r.path).toFixed(1)}` : "no path yet"}`);
      } else {
        const r = gridSearch(cols, rows, blocked, start, goal, m);
        visited = r.visited;
        tree = [];
        route = r.path.map((c) => ({ x: c.x + 0.5, y: c.y + 0.5 }));
        setStats(`${r.visited.length} cells explored · ${r.path.length ? `path ${r.path.length - 1}` : "unreachable"}`);
      }
      draw();
    }
    replanRef.current = replan;

    function layout() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = rect.width * dpr;
      canvas!.height = rect.height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(4, Math.floor(rect.width / CELL));
      rows = Math.max(4, Math.floor(rect.height / CELL));
      blocked = obstacleGrid(cols, rows);
      robot = { x: 1.5, y: Math.floor(rows / 2) + 0.5 };
      goal = { x: cols - 2, y: Math.floor(rows / 2) };
      blocked[cellOf(robot).y * cols + cellOf(robot).x] = 0;
      blocked[goal.y * cols + goal.x] = 0;
      replan();
    }

    function draw() {
      const edge = css("--edge"), fg = css("--foreground"), accent = css("--accent");
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      // Explored cells
      ctx!.fillStyle = accent;
      ctx!.globalAlpha = 0.09;
      for (const i of visited) ctx!.fillRect((i % cols) * CELL + 1, ((i / cols) | 0) * CELL + 1, CELL - 2, CELL - 2);
      ctx!.globalAlpha = 1;
      // Grid and walls
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2;
          ctx!.fillStyle = edge;
          if (blocked[y * cols + x]) ctx!.fillRect(px - 4, py - 4, 8, 8);
          else ctx!.fillRect(px - 0.75, py - 0.75, 1.5, 1.5);
        }
      // RRT tree
      if (tree.length) {
        ctx!.strokeStyle = accent;
        ctx!.globalAlpha = 0.25;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        for (const [a, b] of tree) {
          ctx!.moveTo(a.x * CELL, a.y * CELL);
          ctx!.lineTo(b.x * CELL, b.y * CELL);
        }
        ctx!.stroke();
        ctx!.globalAlpha = 1;
      }
      // Route
      if (route.length > 1) {
        ctx!.strokeStyle = accent;
        ctx!.globalAlpha = 0.7;
        ctx!.lineWidth = 1.5;
        ctx!.setLineDash([3, 3]);
        ctx!.beginPath();
        route.forEach((p, i) => (i ? ctx!.lineTo(p.x * CELL, p.y * CELL) : ctx!.moveTo(p.x * CELL, p.y * CELL)));
        ctx!.stroke();
        ctx!.setLineDash([]);
        ctx!.globalAlpha = 1;
      }
      ctx!.strokeStyle = accent;
      ctx!.lineWidth = 1.5;
      ctx!.strokeRect(goal.x * CELL + 2, goal.y * CELL + 2, CELL - 4, CELL - 4);
      ctx!.fillStyle = fg;
      ctx!.beginPath();
      ctx!.arc(robot.x * CELL, robot.y * CELL, 4.5, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Move along the route at a steady speed (cells per frame).
    function tick() {
      if (route.length > 1) {
        const next = route[1];
        const dx = next.x - robot.x, dy = next.y - robot.y;
        const d = Math.hypot(dx, dy);
        const speed = 0.18;
        if (d <= speed) {
          robot = next;
          route.shift();
        } else robot = { x: robot.x + (dx / d) * speed, y: robot.y + (dy / d) * speed };
        draw();
      }
      raf = requestAnimationFrame(tick);
    }

    function cellAt(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / CELL), y = Math.floor((e.clientY - rect.top) / CELL);
      return x < 0 || y < 0 || x >= cols || y >= rows ? null : { x, y };
    }
    function onMove(e: PointerEvent) {
      const c = cellAt(e);
      if (!c || blocked[c.y * cols + c.x] || (c.x === goal.x && c.y === goal.y)) return;
      goal = c;
      if (!pending) pending = requestAnimationFrame(() => {
        pending = 0;
        replan();
      });
    }
    function onClick(e: MouseEvent) {
      const c = cellAt(e);
      const r = cellOf(robot);
      if (!c || (c.x === r.x && c.y === r.y) || (c.x === goal.x && c.y === goal.y)) return;
      blocked[c.y * cols + c.x] ^= 1;
      replan();
    }

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    canvas.addEventListener("click", onClick);
    // Only animate while the cover is on screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !reduced) raf = requestAnimationFrame(tick);
    });
    if (!reduced) {
      canvas.addEventListener("pointermove", onMove);
      io.observe(canvas);
    }
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      replanRef.current = () => {};
    };
  }, []);

  return (
    <div className="relative h-24 border-b sm:h-28 print:hidden">
      <canvas ref={canvasRef} className="absolute inset-0 size-full cursor-crosshair" aria-hidden="true" />
      {intro && <IntroOverlay name={intro.name} title={intro.title} />}
      <div className="absolute right-2 bottom-2 flex items-center gap-2 rounded-md border bg-background/85 px-2 py-1 font-mono text-[10px] text-muted-foreground backdrop-blur">
        <div className="flex overflow-hidden rounded border" role="group" aria-label="Path planner">
          {MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)} aria-pressed={mode === m.id} className={`px-1.5 py-0.5 ${mode === m.id ? "bg-foreground text-background" : "hover:text-foreground"}`}>
              {m.label}
            </button>
          ))}
        </div>
        <span>{stats}</span>
        <span className="hidden text-muted-foreground/70 md:inline">· move to set goal, click for walls</span>
      </div>
    </div>
  );
}

function pathLength(p: Point[]) {
  let d = 0;
  for (let i = 1; i < p.length; i++) d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  return d;
}
