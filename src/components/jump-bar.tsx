"use client";

import { useEffect, useRef, useState } from "react";

/** Sticky in-page navigation for a case study; highlights the section being read. */
export function JumpBar({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  // Keep the active chip in view when the bar scrolls sideways.
  useEffect(() => {
    barRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <nav aria-label="On this page" className="sticky top-12 z-30 border-b bg-background/90 backdrop-blur sm:top-[89px] print:hidden">
      <div ref={barRef} className="flex gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none]">
        <span className="shrink-0 self-center pr-1 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">Jump to</span>
        {items.map((i) => (
          <a
            key={i.id}
            href={`#${i.id}`}
            data-id={i.id}
            aria-current={active === i.id ? "location" : undefined}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${active === i.id ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {i.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
