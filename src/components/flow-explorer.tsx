"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import type { FlowStep } from "@/data/profile";

/** Clickable step diagram. Click a step for its parts; Play walks through the steps in order. */
export function FlowExplorer({ steps }: { steps: FlowStep[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (active >= steps.length - 1) setPlaying(false);
      else setActive((a) => a + 1);
    }, 1400);
    return () => clearTimeout(t);
  }, [playing, active, steps.length]);

  const step = steps[active];

  return (
    <div className="space-y-3 p-4">
      <ol className="flex flex-col gap-1 sm:flex-row sm:items-stretch">
        {steps.map((s, i) => (
          <li key={s.label} className="flex flex-1 flex-col sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setActive(i);
              }}
              aria-pressed={i === active}
              className={`flex-1 rounded-lg border p-3 text-left transition-all ${i === active ? "border-foreground bg-muted shadow-sm" : i < active ? "bg-muted/40" : "bg-muted/10 hover:bg-muted/40"}`}
            >
              <p className="font-mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
              <p className="text-sm font-semibold">{s.label}</p>
            </button>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className={`mx-auto my-0.5 transition-colors sm:mx-1 sm:my-0 ${i < active ? "text-foreground" : "text-muted-foreground/50"}`}>
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </span>
            )}
          </li>
        ))}
      </ol>

      <div className="rounded-lg border p-3" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{step.label}</p>
            {step.detail && <p className="mt-0.5 text-sm text-muted-foreground">{step.detail}</p>}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!playing && active >= steps.length - 1) setActive(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs"
          >
            {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
            {playing ? "Pause" : "Play"}
          </button>
        </div>
        {step.parts && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {step.parts.map((p) => (
              <li key={p} className="rounded-md border bg-muted/40 px-2 py-1 text-xs">
                {p}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
