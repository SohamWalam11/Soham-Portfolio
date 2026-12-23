"use client";

import { useState } from "react";

export type Note = { tag: string; text: string; fix?: string };
export type Step = { id: string; label: string; color: string; caption: string; notes: Note[] };

// Fixed, slightly uneven tilts so the board looks pinned by hand (no randomness: SSR-safe).
const TILT = [-2.2, 1.4, -0.8, 2, -1.6, 0.9, -2.6, 1.8];

/** "How I work" stepper: pick a step, the board of notes below swaps. */
export function Process({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div>
      <div role="tablist" aria-label="How I work" className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-x-1 gap-y-3">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center">
            {i > 0 && <span aria-hidden="true" className={`mx-1 h-0.5 w-5 sm:w-8 ${i <= active ? "bg-ink" : "bg-ink/20"}`} />}
            <button
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === active}
              aria-controls="process-board"
              onClick={() => setActive(i)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 font-grotesk text-base font-semibold transition-all sm:text-lg ${
                i === active ? "chunky -translate-y-0.5 bg-white" : "text-ink/40 hover:text-ink"
              }`}
            >
              <span className="size-3 rounded-[3px]" style={{ background: s.color }} />
              {s.label}
            </button>
          </div>
        ))}
      </div>

      <div className="relative mx-auto mt-8 max-w-5xl overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_30px_60px_-30px_rgba(14,14,14,0.35)]">
        <div className="flex items-center gap-2 border-b border-ink/10 px-4 py-2.5 text-xs text-ink/50">
          <span className="size-2.5 rounded-full bg-ink/15" />
          <span className="size-2.5 rounded-full bg-ink/15" />
          <span className="size-2.5 rounded-full bg-ink/15" />
          <span className="ml-2 font-mono">notes from production</span>
          <span className="ml-auto rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] text-white">
            {step.notes.length} that matter
          </span>
        </div>
        <div
          id="process-board"
          role="tabpanel"
          aria-labelledby={`tab-${step.id}`}
          key={step.id}
          className="grid min-h-[22rem] grid-cols-1 gap-5 bg-[radial-gradient(rgba(14,14,14,0.08)_1px,transparent_1px)] [background-size:18px_18px] p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3"
        >
          {step.notes.map((n, i) => (
            <figure
              key={n.text}
              className="note-in self-start rounded-md bg-paper p-4 shadow-[0_8px_18px_-10px_rgba(14,14,14,0.45)]"
              style={{ rotate: `${TILT[i % TILT.length]}deg`, animationDelay: `${i * 60}ms` }}
            >
              <figcaption className="text-xs font-medium text-ink/50">{n.tag}</figcaption>
              <p className={`mt-1 text-[15px] leading-snug font-medium ${n.fix ? "decoration-k-pink decoration-2 line-through" : ""}`}>{n.text}</p>
              {n.fix && <p className="mt-2 font-hand text-xl leading-tight text-k-blue">{n.fix}</p>}
            </figure>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-5 max-w-2xl text-center text-ink/60">
        <span className="font-semibold text-ink">{step.label}.</span> {step.caption}
      </p>
    </div>
  );
}
