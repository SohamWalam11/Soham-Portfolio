"use client";

import { useEffect, useRef, useState } from "react";
import { useTool } from "@/components/studio/tool";

type Box = { name: string; x: number; y: number; w: number; h: number };

/**
 * With the select tool, hovering anything marked data-layer="Name" outlines it like a design tool:
 * a blue frame with corner handles, its layer name above and its size below. Mouse only.
 */
export function SelectOverlay() {
  const tool = useTool();
  const [box, setBox] = useState<Box | null>(null);
  const current = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (tool !== "select" || !matchMedia("(hover: hover) and (pointer: fine)").matches) {
      current.current = null;
      setBox(null);
      return;
    }
    let raf = 0;
    const measure = () => {
      const el = current.current;
      if (!el || !el.isConnected) return setBox(null);
      const r = el.getBoundingClientRect();
      setBox({ name: el.dataset.layer ?? "", x: r.left, y: r.top, w: r.width, h: r.height });
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-layer]") ?? null;
      if (el === current.current) return;
      current.current = el;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const onLeave = () => {
      current.current = null;
      setBox(null);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [tool]);

  if (!box) return null;
  const handle = "absolute size-[7px] border border-[#3b82f6] bg-white";
  return (
    <div aria-hidden="true" className="select-layer pointer-events-none fixed top-0 left-0 z-40" style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}>
      <div className="absolute inset-0 outline outline-1 outline-[#3b82f6]" />
      <span className={`${handle} -top-[4px] -left-[4px]`} />
      <span className={`${handle} -top-[4px] -right-[4px]`} />
      <span className={`${handle} -bottom-[4px] -left-[4px]`} />
      <span className={`${handle} -right-[4px] -bottom-[4px]`} />
      {box.name && <span className="absolute -top-6 left-0 text-xs font-medium whitespace-nowrap text-[#3b82f6]">{box.name}</span>}
      <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded bg-[#3b82f6] px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-white tabular-nums">
        {Math.round(box.w)} × {Math.round(box.h)}
      </span>
    </div>
  );
}
