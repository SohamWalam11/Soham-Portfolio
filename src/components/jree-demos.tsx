"use client";

import { Mic, MicOff, Power, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* 6. Microphone noise threshold                                       */
/* ------------------------------------------------------------------ */

/**
 * Live level meter from the visitor's microphone with a draggable threshold.
 * Audio is analysed in the browser only; nothing is recorded or sent anywhere.
 */
export function NoiseMeter() {
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  const [level, setLevel] = useState(0);
  const [threshold, setThreshold] = useState(35);
  const [flags, setFlags] = useState(0);
  const cleanup = useRef<() => void>(() => {});
  const above = useRef(false);

  useEffect(() => () => cleanup.current(), []);

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      let raf = 0;
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length);
        // Map roughly -60..0 dBFS onto 0..100.
        const db = 20 * Math.log10(rms || 1e-6);
        setLevel(Math.max(0, Math.min(100, ((db + 60) / 60) * 100)));
        raf = requestAnimationFrame(tick);
      };
      tick();
      cleanup.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
      };
      setOn(true);
    } catch {
      setError("Microphone access was blocked or isn't available.");
    }
  }

  function stop() {
    cleanup.current();
    cleanup.current = () => {};
    setOn(false);
    setLevel(0);
  }

  useEffect(() => {
    const isAbove = level > threshold;
    if (isAbove && !above.current) setFlags((f) => f + 1);
    above.current = isAbove;
  }, [level, threshold]);

  const loud = on && level > threshold;

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">
        Every microphone has a different noise floor, so one fixed threshold flags some students constantly and misses others. Turn on your mic, then drag the threshold to just above your room&apos;s noise.
      </p>
      <div className="relative h-8 overflow-hidden rounded-md border bg-muted/40">
        <div className={`h-full transition-[width] duration-75 ${loud ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${level}%` }} />
        <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${threshold}%` }} aria-hidden="true" />
      </div>
      <label className="flex items-center gap-3 text-xs text-muted-foreground">
        Threshold
        <input type="range" min={5} max={95} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="flex-1" />
        <span className="w-8 font-mono">{threshold}</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={on ? stop : start} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background">
          {on ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
          {on ? "Stop microphone" : "Use my microphone"}
        </button>
        <span className={`text-sm ${loud ? "text-red-500" : "text-muted-foreground"}`}>{loud ? "Noise flagged" : on ? "Quiet" : "Off"}</span>
        <span className="font-mono text-xs text-muted-foreground">flags: {flags}</span>
      </div>
      {error && <p className="text-xs text-red-500" role="alert">{error}</p>}
      <p className="text-[11px] text-muted-foreground">Audio stays in your browser. Nothing is recorded or sent.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Power-cut recovery                                               */
/* ------------------------------------------------------------------ */

const QUESTIONS = [
  { q: "Which HTTP method is idempotent?", options: ["POST", "PUT", "PATCH"] },
  { q: "What does SQL's JOIN combine?", options: ["Rows from tables", "Databases", "Indexes"] },
  { q: "Big-O of binary search?", options: ["O(n)", "O(log n)", "O(1)"] },
  { q: "Which is a NoSQL database?", options: ["PostgreSQL", "MongoDB", "SQLite"] },
  { q: "What does CSS stand for?", options: ["Cascading Style Sheets", "Computer Style Syntax", "Coded Site Styles"] },
];

const KEY = "jree-demo-exam";
type ExamState = { answers: (number | null)[]; current: number; secondsLeft: number };
const fresh = (): ExamState => ({ answers: QUESTIONS.map(() => null), current: 0, secondsLeft: 300 });

/** A tiny exam that saves after every answer, so "cutting the power" resumes where you left off. */
export function PowerCutDemo() {
  const [state, setState] = useState<ExamState>(fresh);
  const [blackout, setBlackout] = useState<"off" | "dark" | "restoring">("off");
  const [resumed, setResumed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) setState(JSON.parse(saved) as ExamState);
  }, []);

  useEffect(() => {
    if (blackout !== "off" || state.current >= QUESTIONS.length) return;
    const t = setInterval(() => setState((s) => save({ ...s, secondsLeft: Math.max(0, s.secondsLeft - 1) })), 1000);
    return () => clearInterval(t);
  }, [blackout, state.current]);

  function save(s: ExamState) {
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }

  function answer(i: number) {
    setState((s) => {
      const answers = [...s.answers];
      answers[s.current] = i;
      return save({ ...s, answers, current: s.current + 1 });
    });
    setResumed(false);
  }

  function cutPower() {
    setBlackout("dark");
    // In-memory state is lost; only what was saved survives.
    setState(fresh());
    setTimeout(() => setBlackout("restoring"), 1500);
    setTimeout(() => {
      const saved = localStorage.getItem(KEY);
      setState(saved ? (JSON.parse(saved) as ExamState) : fresh());
      setResumed(true);
      setBlackout("off");
    }, 2600);
  }

  function restart() {
    localStorage.removeItem(KEY);
    setState(fresh());
    setResumed(false);
  }

  const finished = state.current >= QUESTIONS.length;
  const mm = String(Math.floor(state.secondsLeft / 60)).padStart(1, "0");
  const ss = String(state.secondsLeft % 60).padStart(2, "0");

  return (
    <div className="relative overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between border-b px-4 py-2 text-xs text-muted-foreground">
        <span>
          Question {Math.min(state.current + 1, QUESTIONS.length)} of {QUESTIONS.length}
        </span>
        <span className="font-mono">
          {mm}:{ss}
        </span>
      </div>
      <div className="p-4">
        {resumed && <p className="mb-3 rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">Power restored. Your answers and timer were recovered.</p>}
        {finished ? (
          <p className="text-sm">Exam submitted with all {QUESTIONS.length} answers.</p>
        ) : (
          <>
            <p className="text-sm font-medium">{QUESTIONS[state.current].q}</p>
            <div className="mt-3 grid gap-1.5">
              {QUESTIONS[state.current].options.map((o, i) => (
                <button key={o} type="button" onClick={() => answer(i)} className="rounded-md border px-3 py-2 text-left text-sm hover:bg-muted">
                  {o}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {!finished && (
            <button type="button" onClick={cutPower} disabled={state.current === 0} className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40">
              <Power className="size-3.5" /> Cut power
            </button>
          )}
          <button type="button" onClick={restart} className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm">
            <RotateCcw className="size-3.5" /> Restart
          </button>
        </div>
        {state.current === 0 && !finished && <p className="mt-2 text-[11px] text-muted-foreground">Answer a question or two, then cut the power.</p>}
      </div>
      {blackout !== "off" && (
        <div className="absolute inset-0 grid place-items-center bg-black text-sm text-zinc-400">
          {blackout === "dark" ? "⚡ Power lost" : "Restarting… recovering exam"}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Scorer benchmark bars                                            */
/* ------------------------------------------------------------------ */

/** Animated benchmark bars that fill when scrolled into view. */
export function ScoreBars({
  bars,
  total,
  unit = "fraction",
  title,
  note,
}: {
  bars: { label: string; score: number; highlight?: boolean }[];
  total: number;
  /** How values are printed: "24/85", "99%", "0.24 s" or the plain number. */
  unit?: "fraction" | "%" | "s" | "raw";
  title?: string;
  note?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-3 rounded-lg border p-4">
      {title && <p className="text-sm font-medium">{title}</p>}
      {bars.map((b) => (
        <div key={b.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className={b.highlight ? "font-semibold" : "text-muted-foreground"}>{b.label}</span>
            <span className="font-mono">
              {unit === "fraction" ? `${b.score}/${total}` : unit === "%" ? `${b.score}%` : unit === "s" ? `${b.score} s` : `${b.score}`}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-out motion-reduce:transition-none ${b.highlight ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
              style={{ width: visible ? `${(b.score / total) * 100}%` : "0%" }}
            />
          </div>
        </div>
      ))}
      {note && <p className="text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );
}
