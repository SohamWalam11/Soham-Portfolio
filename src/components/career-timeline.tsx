"use client";

import { useRef, useState } from "react";

/** Months are counted as year * 12 + monthIndex. */
export type TimelineRow = {
  label: string;
  sublabel?: string;
  kind: "education" | "work" | "cert" | "oss";
  /** Periods (inclusive months) drawn as bars. */
  spans?: { from: number; to: number; current?: boolean }[];
  /** Single-month events drawn as markers. */
  points?: { at: number; label: string }[];
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (m: number) => `${MONTHS[m % 12]} ${Math.floor(m / 12)}`;

const BAR: Record<TimelineRow["kind"], string> = {
  education: "bg-muted-foreground/30",
  work: "bg-foreground/80",
  cert: "bg-sky-500",
  oss: "bg-violet-500",
};

/**
 * Gantt-style career chart: one labelled row per role, year gridlines, a "now" marker,
 * and a cursor (drag, click or arrow keys) that lists what was happening in that month.
 */
export function CareerTimeline({ start, end, rows }: { start: number; end: number; rows: TimelineRow[] }) {
  const [at, setAt] = useState(end);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const span = end - start + 1;
  const left = (m: number) => ((m - start) / span) * 100;
  const width = (from: number, to: number) => ((to - from + 1) / span) * 100;

  const years: number[] = [];
  for (let y = Math.ceil(start / 12); y * 12 <= end; y++) years.push(y);

  function monthFromPointer(clientX: number) {
    const r = trackRef.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return Math.min(end, start + Math.floor(f * span));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 12 : 1;
    if (e.key === "ArrowLeft") setAt((m) => Math.max(start, m - step));
    else if (e.key === "ArrowRight") setAt((m) => Math.min(end, m + step));
    else if (e.key === "Home") setAt(start);
    else if (e.key === "End") setAt(end);
    else return;
    e.preventDefault();
  }

  const active = rows.flatMap((r) =>
    (r.spans ?? []).filter((s) => s.from <= at && at <= s.to).map(() => ({ label: r.label, sublabel: r.sublabel, kind: r.kind })),
  );
  const happened = rows.flatMap((r) => (r.points ?? []).filter((p) => p.at === at).map((p) => ({ ...p, kind: r.kind, row: r.label })));
  const started = rows.flatMap((r) => (r.spans ?? []).filter((s) => s.from === at).map(() => r));

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-[minmax(0,9.5rem)_1fr] sm:grid-cols-[minmax(0,12rem)_1fr]">
        {/* Year axis */}
        <div />
        <div className="relative h-5 font-mono text-[10px] text-muted-foreground">
          {years.map((y) => (
            <span key={y} className="absolute -translate-x-1/2" style={{ left: `${left(y * 12)}%` }}>
              {y}
            </span>
          ))}
        </div>

        {/* Rows */}
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <div className="flex min-h-9 flex-col justify-center border-t pr-3 py-1.5">
              <p className="truncate text-xs font-medium">{r.label}</p>
              {r.sublabel && <p className="truncate text-[11px] text-muted-foreground">{r.sublabel}</p>}
            </div>
            <div className="relative min-h-9 border-t">
              {years.map((y) => (
                <div key={y} className="absolute inset-y-0 w-px bg-edge" style={{ left: `${left(y * 12)}%` }} aria-hidden="true" />
              ))}
              <div className="pointer-events-none absolute inset-y-0 z-10 w-px bg-foreground/40" style={{ left: `${left(at) + width(at, at) / 2}%` }} aria-hidden="true" />
              {r.spans?.map((s) => (
                <div
                  key={s.from}
                  title={`${r.label}: ${fmt(s.from)} – ${s.current ? "Present" : fmt(s.to)}`}
                  className={`absolute top-1/2 h-2.5 -translate-y-1/2 rounded-sm ${BAR[r.kind]} ${s.current ? "rounded-r-none" : ""}`}
                  style={{ left: `${left(s.from)}%`, width: `${Math.max(0.8, width(s.from, s.to))}%` }}
                />
              ))}
              {r.points?.map((p) => (
                <button
                  key={`${p.label}-${p.at}`}
                  type="button"
                  title={`${fmt(p.at)}: ${p.label}`}
                  aria-label={`${fmt(p.at)}: ${p.label}`}
                  onClick={() => setAt(p.at)}
                  className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 ring-2 ring-background ${BAR[r.kind]}`}
                  style={{ left: `${left(p.at) + width(p.at, p.at) / 2}%` }}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Cursor track */}
        <div className="border-t pt-2 pr-3 font-mono text-[10px] text-muted-foreground">Drag to explore</div>
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Month"
          aria-valuemin={start}
          aria-valuemax={end}
          aria-valuenow={at}
          aria-valuetext={fmt(at)}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            dragging.current = true;
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
            setAt(monthFromPointer(e.clientX));
          }}
          onPointerMove={(e) => dragging.current && setAt(monthFromPointer(e.clientX))}
          onPointerUp={() => (dragging.current = false)}
          className="relative h-7 cursor-ew-resize touch-none border-t outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <div className="absolute inset-x-0 top-3 h-px bg-edge" />
          <div className="absolute top-1.5 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-background" style={{ left: `${left(at) + width(at, at) / 2}%` }}>
            {fmt(at)}
          </div>
        </div>
      </div>

      <div className="rounded-lg border" aria-live="polite">
        <div className="flex items-baseline justify-between border-b px-4 py-2">
          <p className="font-mono text-sm font-semibold">{fmt(at)}</p>
          {at === end && <p className="text-[11px] text-muted-foreground">Today</p>}
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">In progress</p>
            {active.length ? (
              <ul className="mt-2 space-y-1.5 text-sm">
                {active.map((a) => (
                  <li key={a.label} className="flex items-start gap-2">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-sm ${BAR[a.kind]}`} />
                    <span>
                      <span className="font-medium">{a.label}</span>
                      {a.sublabel && <span className="text-muted-foreground"> · {a.sublabel}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Nothing in progress.</p>
            )}
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">This month</p>
            {started.length || happened.length ? (
              <ul className="mt-2 space-y-1.5 text-sm">
                {started.map((r) => (
                  <li key={`s-${r.label}`} className="flex items-start gap-2">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-sm ${BAR[r.kind]}`} />
                    <span>
                      Started <span className="font-medium">{r.label}</span>
                    </span>
                  </li>
                ))}
                {happened.map((h) => (
                  <li key={`p-${h.label}`} className="flex items-start gap-2">
                    <span className={`mt-1.5 size-2 shrink-0 rotate-45 ${BAR[h.kind]}`} />
                    <span>
                      <span className="font-medium">{h.label}</span>
                      <span className="text-muted-foreground"> · {h.row}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No new milestones.</p>
            )}
          </div>
        </div>
      </div>

      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-4 rounded-sm ${BAR.education}`} />Education</span>
        <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-4 rounded-sm ${BAR.work}`} />Role</span>
        <span className="inline-flex items-center gap-1.5"><span className={`size-2 rotate-45 ${BAR.cert}`} />Certificate</span>
        <span className="inline-flex items-center gap-1.5"><span className={`size-2 rotate-45 ${BAR.oss}`} />Open source</span>
        <span>Use ← → to move by month, Shift for a year.</span>
      </p>
    </div>
  );
}
