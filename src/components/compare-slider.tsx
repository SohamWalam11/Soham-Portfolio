"use client";

import { useRef, useState } from "react";

/**
 * Before/after comparison: two panes stacked, with a draggable divider revealing the "after" pane.
 * Keyboard: focus the divider and use the arrow keys.
 */
export function CompareSlider({ before, after, beforeLabel = "Before", afterLabel = "After" }: { before: React.ReactNode; after: React.ReactNode; beforeLabel?: string; afterLabel?: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function fromPointer(clientX: number) {
    const r = ref.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }

  return (
    <div
      ref={ref}
      className="relative touch-none overflow-hidden rounded-lg border select-none"
      onPointerDown={(e) => {
        dragging.current = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        fromPointer(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
    >
      <div>{before}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} aria-hidden={pos > 98 ? true : undefined}>
        {after}
      </div>
      <span className="pointer-events-none absolute top-2 left-2 rounded bg-background/90 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{beforeLabel}</span>
      <span className="pointer-events-none absolute top-2 right-2 rounded bg-background/90 px-1.5 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">{afterLabel}</span>
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
          else if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
          else return;
          e.preventDefault();
        }}
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 cursor-ew-resize bg-foreground"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-background text-[10px] shadow">⇆</span>
      </div>
    </div>
  );
}
