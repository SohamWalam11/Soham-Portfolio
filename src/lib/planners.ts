// Path planners on an occupancy grid, shared by the cover, the ambient robot and the game.
// Cells are indexed y * cols + x; `blocked[i] === 1` means a wall.

export type Cell = { x: number; y: number };
export type Point = { x: number; y: number };
export type GridAlgo = "astar" | "dijkstra" | "bfs";

/**
 * Grid search. A* uses the Manhattan heuristic; Dijkstra is the same search without it;
 * BFS expands in plain first-in-first-out order. Returns the path (start..goal, [] if unreachable)
 * and the cells in the order they were expanded, so callers can draw the search.
 */
export function gridSearch(cols: number, rows: number, blocked: Uint8Array, start: Cell, goal: Cell, algo: GridAlgo) {
  const idx = (x: number, y: number) => y * cols + x;
  const target = idx(goal.x, goal.y);
  const came = new Int32Array(cols * rows).fill(-1);
  const visited: number[] = [];
  const startI = idx(start.x, start.y);
  const neighbours = (c: number) => {
    const cx = c % cols, cy = (c / cols) | 0;
    const out: number[] = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !blocked[idx(nx, ny)]) out.push(idx(nx, ny));
    }
    return out;
  };
  const build = (end: number) => {
    const path: Cell[] = [];
    for (let c = end; c !== -1; c = came[c]) path.push({ x: c % cols, y: (c / cols) | 0 });
    return path.reverse();
  };

  if (algo === "bfs") {
    const seen = new Uint8Array(cols * rows);
    const queue = [startI];
    seen[startI] = 1;
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head];
      visited.push(cur);
      if (cur === target) return { path: build(cur), visited };
      for (const n of neighbours(cur)) if (!seen[n]) {
        seen[n] = 1;
        came[n] = cur;
        queue.push(n);
      }
    }
    return { path: [], visited };
  }

  const h = algo === "dijkstra" ? () => 0 : (c: number) => Math.abs((c % cols) - goal.x) + Math.abs(((c / cols) | 0) - goal.y);
  const g = new Float32Array(cols * rows).fill(Infinity);
  const closed = new Uint8Array(cols * rows);
  const open = [startI];
  g[startI] = 0;
  while (open.length) {
    // Small grids: a linear scan for the lowest f keeps this dependency-free.
    let best = 0;
    for (let i = 1; i < open.length; i++) if (g[open[i]] + h(open[i]) < g[open[best]] + h(open[best])) best = i;
    const cur = open.splice(best, 1)[0];
    if (closed[cur]) continue;
    closed[cur] = 1;
    visited.push(cur);
    if (cur === target) return { path: build(cur), visited };
    for (const n of neighbours(cur)) {
      const cost = g[cur] + 1;
      if (cost < g[n]) {
        g[n] = cost;
        came[n] = cur;
        open.push(n);
      }
    }
  }
  return { path: [], visited };
}

/**
 * RRT (rapidly-exploring random tree), a sampling planner used in robotics. Works in continuous
 * cell coordinates (cell centres are at x + 0.5). Returns the tree's edges and a path, if found.
 */
export function rrt(cols: number, rows: number, blocked: Uint8Array, start: Cell, goal: Cell, rand: () => number = Math.random) {
  const STEP = 1.6, GOAL_BIAS = 0.12, MAX = 1500;
  const s: Point = { x: start.x + 0.5, y: start.y + 0.5 };
  const gl: Point = { x: goal.x + 0.5, y: goal.y + 0.5 };
  const nodes: Point[] = [s];
  const parent: number[] = [-1];
  const edges: [Point, Point][] = [];
  const free = (p: Point) => p.x >= 0 && p.y >= 0 && p.x < cols && p.y < rows && !blocked[Math.floor(p.y) * cols + Math.floor(p.x)];
  const clear = (a: Point, b: Point) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4);
    for (let i = 1; i <= n; i++) if (!free({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n })) return false;
    return true;
  };
  for (let it = 0; it < MAX; it++) {
    const sample = rand() < GOAL_BIAS ? gl : { x: rand() * cols, y: rand() * rows };
    let near = 0, nd = Infinity;
    nodes.forEach((p, i) => {
      const d = (p.x - sample.x) ** 2 + (p.y - sample.y) ** 2;
      if (d < nd) { nd = d; near = i; }
    });
    const from = nodes[near];
    const dist = Math.sqrt(nd) || 1;
    const to = dist <= STEP ? sample : { x: from.x + ((sample.x - from.x) / dist) * STEP, y: from.y + ((sample.y - from.y) / dist) * STEP };
    if (!free(to) || !clear(from, to)) continue;
    nodes.push(to);
    parent.push(near);
    edges.push([from, to]);
    if (Math.hypot(to.x - gl.x, to.y - gl.y) < STEP && clear(to, gl)) {
      nodes.push(gl);
      parent.push(nodes.length - 2);
      edges.push([to, gl]);
      const path: Point[] = [];
      for (let i = nodes.length - 1; i !== -1; i = parent[i]) path.push(nodes[i]);
      return { edges, path: path.reverse() };
    }
  }
  return { edges, path: [] as Point[] };
}

/** Deterministic pseudo-random obstacle layout, so the grid looks the same on every visit. */
export function obstacleGrid(cols: number, rows: number, density = 0.14) {
  const blocked = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      if (v - Math.floor(v) < density) blocked[y * cols + x] = 1;
    }
  return blocked;
}
