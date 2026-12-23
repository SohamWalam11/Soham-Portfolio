"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * "Shared editor" headline: named cursors (one per project, plus Soham) type the sentence, fix a typo,
 * select their own phrase, colour it and pin a badge with the project's headline number.
 *
 * The script plays once when the block scrolls into view; Replay runs it again. An invisible copy of
 * the finished text reserves the height, so nothing below moves while it types. Reduced motion shows
 * the finished state with no cursors. Screen readers get the plain sentence.
 */

export type StudioBadge = { label: string; href: string };
type Who = "soham" | "rosfix" | "jree" | "hostbound";

const COLOR: Record<Who, string> = {
  soham: "var(--accent)",
  rosfix: "#10b981",
  jree: "#f59e0b",
  hostbound: "#8b5cf6",
};
const NAME: Record<Who, string> = { soham: "soham", rosfix: "rosfix", jree: "jree", hostbound: "hostbound" };

/** The finished text. `who` marks a phrase a project's cursor will select and badge. */
const SEGMENTS: { id: string; text: string; who?: Exclude<Who, "soham"> }[] = [
  { id: "a", text: "I ship tools that keep " },
  { id: "robots", text: "robots safe", who: "rosfix" },
  { id: "b", text: ", " },
  { id: "exams", text: "exams fair", who: "jree" },
  { id: "c", text: " and " },
  { id: "code", text: "untrusted code", who: "hostbound" },
  { id: "d", text: " in its box." },
];
const SUBLINE = "Rust, ROS 2, WebAssembly, FastAPI and RAG, shipped to production and to crates.io and PyPI.";

type State = {
  text: Record<string, string>;
  sub: string;
  /** Who is typing into which segment (shows a caret). */
  caret: { id: string; who: Who } | null;
  /** Segment being swept by a selection, and segments already marked. */
  selecting: string | null;
  marked: Record<string, boolean>;
  badges: Record<string, boolean>;
};

const empty = (): State => ({
  text: Object.fromEntries(SEGMENTS.map((s) => [s.id, ""])),
  sub: "",
  caret: null,
  selecting: null,
  marked: {},
  badges: {},
});
const finished = (): State => ({
  text: Object.fromEntries(SEGMENTS.map((s) => [s.id, s.text])),
  sub: SUBLINE,
  caret: null,
  selecting: null,
  marked: Object.fromEntries(SEGMENTS.filter((s) => s.who).map((s) => [s.id, true])),
  badges: Object.fromEntries(SEGMENTS.filter((s) => s.who).map((s) => [s.id, true])),
});

type Pos = { x: number; y: number; on: boolean };

export function CursorStudio({ badges }: { badges: Record<"rosfix" | "jree" | "hostbound", StudioBadge> }) {
  const [state, setState] = useState<State>(empty);
  const [cursors, setCursors] = useState<Record<Who, Pos>>(() => ({
    soham: { x: 0, y: 0, on: false },
    rosfix: { x: 0, y: 0, on: false },
    jree: { x: 0, y: 0, on: false },
    hostbound: { x: 0, y: 0, on: false },
  }));
  const [done, setDone] = useState(false);
  const [reduced, setReduced] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const segRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const runId = useRef(0);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setState(finished());
      setDone(true);
      return;
    }

    const id = ++runId.current;
    const alive = () => runId.current === id;
    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => setTimeout(() => (alive() ? resolve() : reject(new Error("stopped"))), ms));

    // Where a segment's text currently ends (or starts), relative to the box.
    const point = (segId: string | "sub", edge: "start" | "end"): { x: number; y: number } => {
      const el = segId === "sub" ? segRefs.current.sub : segRefs.current[segId];
      const b = box.getBoundingClientRect();
      const rects = el ? Array.from(el.getClientRects()) : [];
      const r = edge === "end" ? rects.at(-1) : rects[0];
      if (!r) {
        const e = el?.getBoundingClientRect();
        return e ? { x: e.left - b.left, y: e.bottom - b.top } : { x: 0, y: 0 };
      }
      return { x: (edge === "end" ? r.right : r.left) - b.left, y: r.bottom - b.top - r.height * 0.25 };
    };
    const move = (who: Who, p: { x: number; y: number }) =>
      setCursors((c) => ({ ...c, [who]: { x: p.x, y: p.y, on: true } }));
    const hide = (who: Who) => setCursors((c) => ({ ...c, [who]: { ...c[who], on: false } }));
    const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

    const type = async (who: Who, segId: string, chars: string, ms = 24) => {
      for (const ch of chars) {
        setState((s) =>
          segId === "sub"
            ? { ...s, sub: s.sub + ch, caret: { id: segId, who } }
            : { ...s, text: { ...s.text, [segId]: s.text[segId] + ch }, caret: { id: segId, who } },
        );
        await nextFrame();
        move(who, point(segId, "end"));
        await sleep(ms + (ch === " " ? 15 : Math.random() * 20));
      }
    };
    const erase = async (who: Who, segId: string, n: number) => {
      for (let i = 0; i < n; i++) {
        setState((s) => ({ ...s, text: { ...s.text, [segId]: s.text[segId].slice(0, -1) }, caret: { id: segId, who } }));
        await nextFrame();
        move(who, point(segId, "end"));
        await sleep(60);
      }
    };
    const select = async (who: Who, segId: string) => {
      move(who, point(segId, "start"));
      await sleep(450);
      setState((s) => ({ ...s, selecting: segId }));
      move(who, point(segId, "end"));
      await sleep(550);
      setState((s) => ({ ...s, selecting: null, marked: { ...s.marked, [segId]: true } }));
      await sleep(150);
      setState((s) => ({ ...s, badges: { ...s.badges, [segId]: true } }));
      await sleep(450);
      hide(who); // its job is done; the pin stays
    };

    const play = async () => {
      setDone(false);
      setState(empty());
      setCursors((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { ...v, on: false }])) as Record<Who, Pos>);
      await sleep(300);
      // Soham starts the sentence.
      await type("soham", "a", "I ship tools that keep ");
      await type("soham", "robots", "robots safe");
      await type("soham", "b", ", ");
      await type("soham", "exams", "exams fair");
      await type("soham", "c", " and ");
      // HostBound takes over its own phrase, with a typo it fixes.
      setState((s) => ({ ...s, caret: null }));
      move("soham", { x: (boxRef.current?.clientWidth ?? 600) * 0.55, y: -14 });
      await sleep(200);
      await type("hostbound", "code", "untrs", 45);
      await sleep(280);
      await erase("hostbound", "code", 2);
      await type("hostbound", "code", "rusted code", 35);
      await type("soham", "d", " in its box.");
      setState((s) => ({ ...s, caret: null }));
      hide("soham");
      // Each project claims its phrase.
      await select("rosfix", "robots");
      await select("jree", "exams");
      await select("hostbound", "code");
      // Soham signs off with the stack line.
      await type("soham", "sub", SUBLINE, 8);
      setState((s) => ({ ...s, caret: null }));
      await sleep(1200);
      hide("soham");
      setDone(true);
    };

    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          io.disconnect();
          play().catch(() => {});
        }
      },
      { threshold: 0.45 },
    );
    io.observe(box);
    return () => {
      runId.current++;
      io.disconnect();
    };
  }, [replay]);

  const renderSeg = (s: (typeof SEGMENTS)[number], live: boolean) => {
    const st = live ? state : finished();
    const text = st.text[s.id];
    const who = s.who;
    const marked = who && st.marked[s.id];
    const selecting = live && st.selecting === s.id;
    const color = who ? COLOR[who] : undefined;
    return (
      <span key={s.id} className={who ? "relative inline-block leading-none" : undefined}>
        <span
          ref={live ? (el) => { segRefs.current[s.id] = el; } : undefined}
          className="rounded-[0.12em] [box-decoration-break:clone] transition-[background-size,color] duration-700 ease-out"
          style={
            who
              ? {
                  backgroundImage: `linear-gradient(color-mix(in oklch, ${color} ${marked ? 22 : 30}%, transparent), color-mix(in oklch, ${color} ${marked ? 22 : 30}%, transparent))`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: selecting || marked ? "100% 100%" : "0% 100%",
                  color: marked ? `color-mix(in oklch, ${color} 70%, var(--foreground))` : undefined,
                }
              : undefined
          }
        >
          {text}
          {live && st.caret?.id === s.id && <Caret color={COLOR[st.caret.who]} />}
        </span>
        {who && st.badges[s.id] && (
          <Link
            href={badges[who].href}
            tabIndex={-1}
            className="animate-[studio-pop_0.35s_cubic-bezier(0.2,0.8,0.2,1)_both] absolute bottom-full left-0 mb-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] leading-none font-normal tracking-normal whitespace-nowrap text-foreground no-underline sm:text-[11px]"
            style={{ borderColor: `color-mix(in oklch, ${color} 55%, transparent)`, background: `color-mix(in oklch, ${color} 12%, var(--background))`, fontVariationSettings: "normal" }}
          >
            <span className="size-1.5 rounded-full" style={{ background: color }} />
            {badges[who].label}
          </Link>
        )}
      </span>
    );
  };

  const headline = "font-display pt-5 text-[clamp(1.75rem,4.6vw,3.25rem)] leading-[1.6] sm:leading-[1.45] font-extrabold tracking-[-0.02em] [font-variation-settings:'wdth'_112]";
  const sub = "mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base";
  const final = finished();

  return (
    <section id="what-i-build" aria-label="What I build" className="no-type relative overflow-hidden px-4 py-10 sm:px-8 sm:py-14">
      <div className="mb-5 flex items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          work.md · {reduced ? "4 contributors" : "4 editing"}
        </span>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          {(Object.keys(COLOR) as Who[]).map((w) => (
            <span key={w} title={NAME[w]} className="grid size-5 place-items-center rounded-full text-[9px] font-semibold text-white uppercase ring-2 ring-background" style={{ background: COLOR[w] }}>
              {w[0]}
            </span>
          ))}
          {!reduced && (
            <button
              type="button"
              onClick={() => setReplay((n) => n + 1)}
              disabled={!done}
              className="ml-2 rounded-md border px-2 py-0.5 transition-opacity hover:text-foreground disabled:opacity-0"
            >
              ↻ Replay
            </button>
          )}
        </span>
      </div>

      <p className="sr-only">
        {SEGMENTS.map((s) => s.text).join("")} {SUBLINE}
      </p>

      <div ref={boxRef} className="relative grid" aria-hidden="true">
        {/* Invisible finished copy: reserves the final height. */}
        <div className="invisible [grid-area:1/1]">
          <p className={headline}>{SEGMENTS.map((s) => renderSeg(s, false))}</p>
          <p className={sub}>{final.sub}</p>
        </div>
        <div className="[grid-area:1/1]">
          <p className={headline}>{SEGMENTS.map((s) => renderSeg(s, true))}</p>
          <p className={sub}>
            <span ref={(el) => { segRefs.current.sub = el; }}>{state.sub}</span>
            {state.caret?.id === "sub" && <Caret color={COLOR.soham} />}
          </p>
        </div>
        {!reduced &&
          (Object.keys(cursors) as Who[]).map((w) => (
            <Cursor key={w} who={w} pos={cursors[w]} />
          ))}
      </div>
    </section>
  );
}

function Caret({ color }: { color: string }) {
  return <span className="ml-px inline-block h-[0.95em] w-[2px] translate-y-[0.12em] animate-[studio-blink_1s_steps(1)_infinite]" style={{ background: color }} />;
}

function Cursor({ who, pos }: { who: Who; pos: Pos }) {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 z-10 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
      style={{ transform: `translate(${pos.x}px, ${pos.y}px)`, opacity: pos.on ? 1 : 0 }}
    >
      <svg width="16" height="18" viewBox="0 0 16 18" className="drop-shadow-sm">
        <path d="M1 1 L1 15 L5 11 L8 17 L10.5 16 L7.6 10 L13 10 Z" fill={COLOR[who]} stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span className="ml-3 -mt-1 inline-block rounded-full px-2 py-0.5 font-mono text-[10px] text-white shadow-sm" style={{ background: COLOR[who] }}>
        {NAME[who]}
      </span>
    </div>
  );
}
