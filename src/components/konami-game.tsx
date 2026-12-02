"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { gridSearch, type Cell } from "@/lib/planners";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const COLS = 21, ROWS = 13;

type Level = { blocked: Uint8Array; start: Cell; goal: Cell; optimal: number };

/** Random walls, re-rolled until A* finds a path that's long enough to be interesting. */
function makeLevel(n: number): Level {
  const start = { x: 0, y: Math.floor(ROWS / 2) }, goal = { x: COLS - 1, y: Math.floor(Math.random() * ROWS) };
  for (;;) {
    const blocked = new Uint8Array(COLS * ROWS);
    const density = Math.min(0.22 + n * 0.03, 0.38);
    for (let i = 0; i < blocked.length; i++) blocked[i] = Math.random() < density ? 1 : 0;
    blocked[start.y * COLS + start.x] = 0;
    blocked[goal.y * COLS + goal.x] = 0;
    const { path } = gridSearch(COLS, ROWS, blocked, start, goal, "astar");
    if (path.length > COLS) return { blocked, start, goal, optimal: path.length - 1 };
  }
}

/** Easter egg: the Konami code opens a small game. Steer the robot with arrows/WASD and try to match A*. */
export function KonamiGame() {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(1);
  const [map, setMap] = useState<Level | null>(null);
  const [pos, setPos] = useState<Cell>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const typed = useRef<string[]>([]);
  const startedAt = useRef(0);

  const load = useCallback((n: number) => {
    const l = makeLevel(n);
    setMap(l);
    setPos(l.start);
    setMoves(0);
    setWon(false);
    setElapsed(0);
    startedAt.current = Date.now();
  }, []);

  // Detect the code anywhere on the site.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (open) return;
      typed.current = [...typed.current, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-CODE.length);
      if (CODE.every((k, i) => typed.current[i] === k)) {
        typed.current = [];
        setLevel(1);
        load(1);
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, load]);

  // Game controls.
  useEffect(() => {
    if (!open || !map) return;
    const DIRS: Record<string, [number, number]> = {
      ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
    };
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return setOpen(false);
      if (won && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        setLevel((n) => n + 1);
        load(level + 1);
        return;
      }
      const d = DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!d || won) return;
      e.preventDefault();
      setPos((p) => {
        const x = p.x + d[0], y = p.y + d[1];
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS || map!.blocked[y * COLS + x]) return p;
        setMoves((m) => m + 1);
        if (x === map!.goal.x && y === map!.goal.y) setWon(true);
        return { x, y };
      });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, map, won, level, load]);

  useEffect(() => {
    if (!open || won) return;
    const t = setInterval(() => setElapsed((Date.now() - startedAt.current) / 1000), 100);
    return () => clearInterval(t);
  }, [open, won, map]);

  if (!open || !map) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Robot maze game" className="w-full max-w-xl rounded-xl border bg-background p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-mono text-sm font-semibold">
            Level {level} · {moves} moves · {elapsed.toFixed(1)}s
          </p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close game" className="grid size-7 place-items-center rounded-md hover:bg-muted">
            <X className="size-4" />
          </button>
        </div>
        <div className="grid gap-px rounded-md border bg-edge p-px" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const x = i % COLS, y = (i / COLS) | 0;
            const isRobot = pos.x === x && pos.y === y;
            const isGoal = map.goal.x === x && map.goal.y === y;
            return (
              <div key={i} className={`aspect-square ${map.blocked[i] ? "bg-muted-foreground/40" : "bg-background"} grid place-items-center`}>
                {isRobot ? <span className="size-3/5 rounded-full bg-foreground" /> : isGoal ? <span className="size-3/5 rounded-sm border-2 border-accent" /> : null}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          {won
            ? `Reached the goal in ${moves} moves (A* needs ${map.optimal}) — ${moves === map.optimal ? "perfect, you matched A*!" : `${moves - map.optimal} extra`}. Press Enter for the next level.`
            : "Arrow keys or WASD to move. Reach the square. Esc to quit."}
        </p>
      </div>
    </div>
  );
}
