"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Replays HostBound's comparison run of the hostile suite against one embedder. Outcomes are the
 * published results (HostBound README, Windows 11, Wasmtime 51); the 16 guests every embedder
 * contains are summarised in one line, as the README does.
 */

type Embedder = "typical" | "extism" | "boxwren" | "hostbound";
const EMBEDDERS: { id: Embedder; label: string }[] = [
  { id: "typical", label: "Typical Wasmtime embedder" },
  { id: "extism", label: "Extism 1.41.0" },
  { id: "boxwren", label: "boxwren 0.2.5" },
  { id: "hostbound", label: "HostBound" },
];

/** The 6 guests that separate the embedders: [guest, attack, outcome elsewhere, HostBound's outcome]. */
const GUESTS: { id: string; attack: string; escaped: Partial<Record<Embedder, string>> & { default: string }; hostbound: string }[] = [
  { id: "huge-initial-table", attack: "table with 50M elements", escaped: { default: "runs (exit 0)" }, hostbound: "TableLimit" },
  { id: "oversized-module", attack: "20 MiB module", escaped: { default: "compiled and ran", boxwren: "compiled (its cap is 32 MiB)" }, hostbound: "ModuleTooLarge, before compiling" },
  { id: "hostcall-huge-write", attack: "one 32 MiB fd_write", escaped: { default: "host accepted 32 MiB" }, hostbound: "refused (ENOMEM), 0 bytes copied" },
  { id: "random-get-huge", attack: "32 MiB random_get", escaped: { default: "host generated 32 MiB" }, hostbound: "trap" },
  { id: "fd-table-flood", attack: "open handles until it breaks", escaped: { default: "over 1,000 handles held open" }, hostbound: "ResourceLimit at 256" },
  { id: "sleep-forever", attack: "poll_oneoff sleep for 1 h", escaped: { default: "thread stuck (still blocked at 3 s)" }, hostbound: "Timeout at about 1.0 s" },
];

type Line = { text: string; ok?: boolean; dim?: boolean };

function script(e: Embedder): Line[] {
  // The real comparison harness from the HostBound repo; it runs the suite under each embedder.
  const lines: Line[] = [{ text: `$ cargo run --release --manifest-path compare/Cargo.toml   # ${EMBEDDERS.find((x) => x.id === e)!.label}`, dim: true }];
  for (const g of GUESTS) {
    const outcome = e === "hostbound" ? g.hostbound : (g.escaped[e] ?? g.escaped.default);
    lines.push({ text: `${g.id.padEnd(20)} ${g.attack.padEnd(30)} ${outcome}`, ok: e === "hostbound" });
  }
  lines.push({ text: `+ 16 more guests (CPU, stack, memory, capabilities, input, traps)   contained`, ok: true });
  return lines;
}

export function HostileAudit() {
  const [embedder, setEmbedder] = useState<Embedder>("typical");
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const lines = script(embedder);
  const contained = embedder === "hostbound" ? 22 : 16;
  const finished = shown >= lines.length;

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const run = (e: Embedder) => {
    if (timer.current) clearInterval(timer.current);
    setEmbedder(e);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(script(e).length);
      return;
    }
    setShown(0);
    setRunning(true);
    let n = 0;
    timer.current = setInterval(() => {
      n++;
      setShown(n);
      if (n >= script(e).length) {
        clearInterval(timer.current!);
        setRunning(false);
      }
    }, 260);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Embedder">
        {EMBEDDERS.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => run(e.id)}
            aria-pressed={embedder === e.id && shown > 0}
            className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${embedder === e.id && shown > 0 ? "border-foreground bg-foreground text-background" : "hover:bg-muted"}`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
        <div className="flex items-center gap-1.5 border-b border-zinc-800 px-3 py-2">
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="ml-2 font-mono text-[11px] text-zinc-500">hostile suite · 22 guests · 1 s timeout</span>
        </div>
        <pre className="min-h-56 overflow-x-auto p-3 font-mono text-[11px] leading-relaxed sm:text-xs" aria-live="polite">
          {shown === 0 && <span className="text-zinc-500">Pick an embedder to run the audit.</span>}
          {lines.slice(0, shown).map((l, i) => (
            <div key={i} className={l.dim ? "text-zinc-500" : ""}>
              {l.ok !== undefined && <span className={l.ok ? "text-emerald-400" : "text-red-400"}>{l.ok ? "✓ " : "✗ "}</span>}
              {l.text}
            </div>
          ))}
          {running && <span className="inline-block h-3.5 w-1.5 animate-pulse bg-zinc-300 align-middle" />}
        </pre>
        {finished && shown > 0 && (
          <div className="flex items-center gap-3 border-t border-zinc-800 px-3 py-2.5 font-mono text-xs">
            <span className={contained === 22 ? "text-emerald-400" : "text-amber-400"}>
              {contained} / 22 contained
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
              <span className={`block h-full rounded-full ${contained === 22 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${(contained / 22) * 100}%` }} />
            </span>
            {contained < 22 && <span className="text-zinc-400">6 got through on the host side</span>}
          </div>
        )}
      </div>
    </div>
  );
}
