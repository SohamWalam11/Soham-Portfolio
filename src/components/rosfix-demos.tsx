"use client";

import { Check, Play, RotateCcw, Sparkles, Wrench } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { rosfixDemo as demo } from "@/data/rosfix-demo";

type Finding = (typeof demo.findings)[number];

const SEVERITY_CLASS: Record<string, string> = {
  error: "text-red-500",
  warning: "text-amber-500",
};

function RecordedNote({ command }: { command: string }) {
  return (
    <p className="font-mono text-[11px] text-muted-foreground">
      Recorded output of <code>{command}</code> ({demo.recordedWith}) on a sample workspace. It replays in your browser; nothing runs live.
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Playground: files, run, findings on lines, verified fix diff     */
/* ------------------------------------------------------------------ */

export function RosfixPlayground() {
  const [fileIdx, setFileIdx] = useState(0);
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [shown, setShown] = useState(0);
  const [view, setView] = useState<"code" | "diff">("code");
  const [selected, setSelected] = useState<Finding | null>(null);

  const file = demo.files[fileIdx];
  const lines = file.content.split("\n");
  const visible = demo.findings.slice(0, shown);
  const fileFindings = phase === "done" ? demo.findings.filter((f) => f.file === file.path) : [];

  useEffect(() => {
    if (phase !== "running") return;
    if (shown >= demo.findings.length) {
      setPhase("done");
      return;
    }
    const t = setTimeout(() => setShown((s) => s + 1), 350);
    return () => clearTimeout(t);
  }, [phase, shown]);

  function run() {
    setShown(0);
    setSelected(null);
    setView("code");
    setPhase("running");
  }

  function reset() {
    setPhase("idle");
    setShown(0);
    setSelected(null);
    setView("code");
  }

  function jump(f: Finding) {
    setSelected(f);
    setView("code");
    setFileIdx(demo.files.findIndex((x) => x.path === f.file));
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border">
        <div className="flex items-center gap-1 overflow-x-auto border-b bg-muted/40 px-2">
          {demo.files.map((f, i) => {
            const count = phase === "done" ? demo.findings.filter((x) => x.file === f.path).length : 0;
            return (
              <button
                key={f.path}
                type="button"
                onClick={() => {
                  setFileIdx(i);
                  setView("code");
                }}
                className={`relative px-2.5 py-2 font-mono text-xs whitespace-nowrap ${i === fileIdx && view === "code" ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {f.path.split("/").pop()}
                {count > 0 && <span className="ml-1 rounded-full bg-red-500/15 px-1.5 text-[10px] text-red-500">{count}</span>}
              </button>
            );
          })}
          {phase === "done" && (
            <button
              type="button"
              onClick={() => setView("diff")}
              className={`relative ml-auto flex items-center gap-1 px-2.5 py-2 font-mono text-xs whitespace-nowrap ${view === "diff" ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground" : "text-emerald-600 hover:text-foreground"}`}
            >
              <Wrench className="size-3" /> verified fixes
            </button>
          )}
        </div>

        {view === "code" ? (
          <pre className="max-h-80 overflow-auto bg-background py-2 font-mono text-[12.5px] leading-5">
            {lines.map((line, i) => {
              const n = i + 1;
              const hit = fileFindings.find((f) => f.line === n);
              const active = selected && selected.file === file.path && selected.line === n;
              return (
                <div key={i} className={`flex ${hit ? (hit.severity === "error" ? "bg-red-500/10" : "bg-amber-500/10") : ""} ${active ? "ring-1 ring-red-500/40 ring-inset" : ""}`}>
                  <span className="w-10 shrink-0 pr-3 text-right text-muted-foreground/60 select-none">{n}</span>
                  <span className="whitespace-pre">{line || " "}</span>
                  {hit && <span className={`ml-3 shrink-0 pr-3 text-[11px] ${SEVERITY_CLASS[hit.severity]}`}>◀ {hit.rule}</span>}
                </div>
              );
            })}
          </pre>
        ) : (
          <pre className="max-h-80 overflow-auto bg-background p-3 font-mono text-[12.5px] leading-5">
            {demo.diff.split("\n").map((l, i) => (
              <div
                key={i}
                className={l.startsWith("+") && !l.startsWith("+++") ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : l.startsWith("-") && !l.startsWith("---") ? "bg-red-500/10 text-red-600 dark:text-red-400" : "text-muted-foreground"}
              >
                {l || " "}
              </div>
            ))}
          </pre>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={run}
          disabled={phase === "running"}
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background disabled:opacity-50"
        >
          <Play className="size-3.5" /> {phase === "idle" ? "Run rosfix" : "Run again"}
        </button>
        {phase !== "idle" && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm">
            <RotateCcw className="size-3.5" /> Reset
          </button>
        )}
        <code className="font-mono text-xs text-muted-foreground">$ {demo.command}</code>
      </div>

      {phase !== "idle" && (
        <div className="overflow-hidden rounded-lg border bg-zinc-950 p-3 font-mono text-[12px] leading-5 text-zinc-200">
          {visible.map((f) => (
            <button key={f.rule} type="button" onClick={() => jump(f)} className="block w-full rounded px-1 text-left hover:bg-white/5">
              <span className={f.severity === "error" ? "text-red-400" : "text-amber-400"}>
                {f.severity}[{f.rule}]
              </span>
              : {f.message}
              <span className="block pl-4 text-zinc-500">
                --&gt; {f.file}:{f.line}
              </span>
              {"help" in f && f.help && <span className="block pl-4 whitespace-pre-wrap text-sky-400">help: {f.help}</span>}
              {"fix" in f && f.fix && <span className="block pl-4 text-emerald-400">fix (auto): {f.fix}</span>}
            </button>
          ))}
          {phase === "done" && <p className="mt-2 text-zinc-400">{demo.summary}</p>}
        </div>
      )}
      <RecordedNote command={demo.command} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Launch graph explorer: draggable nodes and topics                */
/* ------------------------------------------------------------------ */

type Pos = { x: number; y: number };

function parseParams(): Record<string, [string, string][]> {
  const yaml = demo.files.find((f) => f.path.endsWith("params.yaml"))?.content ?? "";
  const out: Record<string, [string, string][]> = {};
  let node = "";
  for (const line of yaml.split("\n")) {
    const top = line.match(/^(\w+):\s*$/);
    const kv = line.match(/^\s{4}(\w+):\s*(.+)$/);
    if (top) node = `/${top[1]}`;
    else if (kv && node) (out[node] ??= []).push([kv[1], kv[2]]);
  }
  return out;
}

export function LaunchGraph() {
  const { nodes, topics } = demo.graph;
  const params = useMemo(parseParams, []);
  const qosIssue = demo.findings.find((f) => f.rule === "Q001");
  const W = 640, H = 320;

  const initial = useMemo(() => {
    const p: Record<string, Pos> = {};
    nodes.forEach((n, i) => (p[`n${n.id}`] = { x: 90 + i * 230, y: 70 }));
    topics.forEach((t, i) => (p[`t${t.name}`] = { x: 90 + i * 230, y: 240 }));
    return p;
  }, [nodes, topics]);

  const [pos, setPos] = useState(initial);
  const [sel, setSel] = useState<string>("n1");
  const drag = useRef<{ key: string; dx: number; dy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  function toSvg(e: React.PointerEvent) {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }

  function onDown(key: string, e: React.PointerEvent) {
    const p = toSvg(e);
    drag.current = { key, dx: p.x - pos[key].x, dy: p.y - pos[key].y };
    setSel(key);
    (e.target as Element).setPointerCapture(e.pointerId);
  }

  function onMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const p = toSvg(e);
    const { key, dx, dy } = drag.current;
    setPos((prev) => ({ ...prev, [key]: { x: Math.min(W - 60, Math.max(60, p.x - dx)), y: Math.min(H - 25, Math.max(25, p.y - dy)) } }));
  }

  const edges = topics.flatMap((t) => [
    ...t.publishers.map((id) => ({ from: `n${id}`, to: `t${t.name}`, topic: t.name })),
    ...t.subscribers.map((id) => ({ from: `t${t.name}`, to: `n${id}`, topic: t.name })),
  ]);

  const selNode = sel.startsWith("n") ? nodes.find((n) => `n${n.id}` === sel) : null;
  const selTopic = sel.startsWith("t") ? topics.find((t) => `t${t.name}` === sel) : null;
  const name = (id: number) => nodes.find((n) => n.id === id)?.name ?? `#${id}`;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none rounded-lg border bg-muted/20 select-none"
          onPointerMove={onMove}
          onPointerUp={() => (drag.current = null)}
          role="img"
          aria-label="Launch graph: nodes and the topics between them"
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--muted-foreground)" />
            </marker>
          </defs>
          {edges.map((e) => {
            const a = pos[e.from], b = pos[e.to];
            const bad = qosIssue && e.topic === "/scan";
            return (
              <line
                key={`${e.from}-${e.to}`}
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={bad ? "#ef4444" : "var(--muted-foreground)"}
                strokeOpacity={bad ? 0.9 : 0.5}
                strokeWidth={1.5}
                strokeDasharray={bad ? "5 4" : undefined}
                markerEnd="url(#arrow)"
              />
            );
          })}
          {topics.map((t) => {
            const p = pos[`t${t.name}`];
            const key = `t${t.name}`;
            return (
              <g key={key} transform={`translate(${p.x},${p.y})`} onPointerDown={(e) => onDown(key, e)} className="cursor-grab">
                <rect x={-55} y={-14} width={110} height={28} rx={14} fill="var(--background)" stroke={sel === key ? "var(--accent)" : "var(--edge)"} strokeWidth={sel === key ? 2 : 1} />
                <text textAnchor="middle" dy="4" className="fill-foreground font-mono text-[12px]">{t.name}</text>
              </g>
            );
          })}
          {nodes.map((n) => {
            const key = `n${n.id}`;
            const p = pos[key];
            return (
              <g key={key} transform={`translate(${p.x},${p.y})`} onPointerDown={(e) => onDown(key, e)} className="cursor-grab">
                <rect x={-58} y={-20} width={116} height={40} rx={8} fill="var(--muted)" stroke={sel === key ? "var(--accent)" : "var(--edge)"} strokeWidth={sel === key ? 2 : 1} />
                <text textAnchor="middle" dy="5" className="fill-foreground font-mono text-[13px] font-semibold">{n.name}</text>
              </g>
            );
          })}
        </svg>

        <div className="rounded-lg border p-3 text-sm">
          {selNode && (
            <>
              <p className="font-mono text-xs text-muted-foreground">node</p>
              <p className="font-mono font-semibold">{selNode.name}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{selNode.executable}</p>
              <p className="mt-3 text-xs font-medium">Parameters (params.yaml)</p>
              <ul className="mt-1 space-y-0.5 font-mono text-xs text-muted-foreground">
                {(params[selNode.name] ?? []).map(([k, v]) => {
                  const bad = demo.findings.some((f) => f.message.startsWith(`\`${k}\``));
                  return (
                    <li key={k} className={bad ? "text-red-500" : ""}>
                      {k}: {v} {bad && "⚠"}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {selTopic && (
            <>
              <p className="font-mono text-xs text-muted-foreground">topic · {selTopic.type}</p>
              <p className="font-mono font-semibold">{selTopic.name}</p>
              <p className="mt-3 text-xs">
                <span className="font-medium">Publishers:</span> {selTopic.publishers.map(name).join(", ")}
              </p>
              <p className="text-xs">
                <span className="font-medium">Subscribers:</span> {selTopic.subscribers.map(name).join(", ")}
              </p>
              {qosIssue && selTopic.name === "/scan" && (
                <p className="mt-3 rounded-md bg-red-500/10 p-2 text-xs text-red-600 dark:text-red-400">
                  {qosIssue.rule}: publisher offers BEST_EFFORT, subscriber requests RELIABLE. No messages will be delivered.
                </p>
              )}
            </>
          )}
          <p className="mt-4 text-[11px] text-muted-foreground">Drag nodes and topics. Click one to inspect it.</p>
        </div>
      </div>
      <RecordedNote command="rosfix graph src --no-ros --format json" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Fix ranker quiz                                                  */
/* ------------------------------------------------------------------ */

export function RankerQuiz() {
  const { puzzles, declared, command } = demo.ranker;
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const p = puzzles[i];
  const done = i >= puzzles.length;

  function choose(option: string) {
    if (guess) return;
    setGuess(option);
    if (option === p.pick) setScore((s) => s + 1);
  }

  if (done) {
    return (
      <div className="space-y-3 rounded-lg border p-4">
        <p className="text-sm">
          You got <span className="font-semibold">{score}/{puzzles.length}</span>. The learned ranker got all {puzzles.length}, where lexical matching offered no suggestion at all.
        </p>
        <button
          type="button"
          onClick={() => {
            setI(0);
            setScore(0);
            setGuess(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm"
        >
          <RotateCcw className="size-3.5" /> Play again
        </button>
        <RecordedNote command={command} />
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">
        Puzzle {i + 1}/{puzzles.length}. A params file sets <code className="rounded bg-muted px-1 font-mono text-red-500">{p.wrong}</code>, which the node never declares. Which declared parameter was meant?
      </p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {declared.map((d) => {
          const isPick = guess && d === p.pick;
          const isWrong = guess === d && d !== p.pick;
          return (
            <button
              key={d}
              type="button"
              onClick={() => choose(d)}
              disabled={Boolean(guess)}
              className={`flex items-center justify-between rounded-md border px-3 py-2 text-left font-mono text-xs transition-colors ${isPick ? "border-emerald-500 bg-emerald-500/10" : isWrong ? "border-red-500 bg-red-500/10" : "hover:bg-muted"}`}
            >
              {d}
              {isPick && <Check className="size-3.5 text-emerald-500" />}
            </button>
          );
        })}
      </div>
      {guess && (
        <div className="space-y-1 rounded-md bg-muted/50 p-3 text-xs">
          <p>
            <span className="font-medium">Lexical matching</span> (edit distance): no suggestion.
          </p>
          <p className="flex items-center gap-1">
            <Sparkles className="size-3 text-amber-500" />
            <span className="font-medium">Learned ranker:</span> <code className="font-mono">{p.pick}</code>, confidence {p.confidence}%.
          </p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-amber-500 transition-all duration-700" style={{ width: `${p.confidence}%` }} />
          </div>
          <button type="button" onClick={() => { setI(i + 1); setGuess(null); }} className="mt-2 rounded-md bg-foreground px-3 py-1 text-xs font-medium text-background">
            {i + 1 < puzzles.length ? "Next" : "See result"}
          </button>
        </div>
      )}
      <RecordedNote command={command} />
    </div>
  );
}
