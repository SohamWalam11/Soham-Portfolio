"use client";

import { useRef } from "react";
import { BRANDS, BrandMark, type Brand } from "@/components/studio/brand";

/*
 * The tools and registries I ship with, as app-icon tiles floating around the hero: genuine brand
 * marks on glossy tiles. Each can be dragged anywhere; they bob gently unless reduced motion is on.
 */
const TILES: { brand: Brand; className: string }[] = [
  { brand: BRANDS.rust, className: "top-[12%] left-[10%] size-[clamp(64px,6.4vw,92px)] rotate-[-9deg]" },
  { brand: BRANDS.crates, className: "top-[7%] left-[24%] size-[clamp(52px,5vw,72px)] rotate-[7deg]" },
  { brand: BRANDS.pypi, className: "top-[6%] right-[30%] size-[clamp(58px,5.6vw,80px)] rotate-[-5deg]" },
  { brand: BRANDS.ros, className: "top-[20%] right-[9%] size-[clamp(64px,6.6vw,96px)] rotate-[8deg]" },
  { brand: BRANDS.huggingface, className: "top-[46%] left-[5%] size-[clamp(56px,5.4vw,78px)] rotate-[6deg]" },
  { brand: BRANDS.npm, className: "top-[50%] right-[5%] size-[clamp(52px,5vw,72px)] rotate-[-7deg]" },
  { brand: BRANDS.python, className: "bottom-[16%] left-[15%] size-[clamp(62px,6.2vw,90px)] rotate-[-4deg]" },
  { brand: BRANDS.openvsx, className: "bottom-[24%] left-[27%] size-[clamp(48px,4.4vw,64px)] rotate-[9deg]" },
  { brand: BRANDS.claude, className: "bottom-[26%] right-[26%] size-[clamp(50px,4.8vw,70px)] rotate-[-8deg]" },
  { brand: BRANDS.fastapi, className: "right-[13%] bottom-[18%] size-[clamp(60px,6vw,88px)] rotate-[5deg]" },
];

export function FloatingObjects() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
      {TILES.map((t, i) => (
        <Draggable key={t.brand.name} name={t.brand.name} index={i} className={t.className}>
          <span className="brand-tile grid size-full place-items-center rounded-[26%]">
            <BrandMark brand={t.brand} className="size-[54%] text-neutral-900 dark:text-white" />
          </span>
        </Draggable>
      ))}
    </div>
  );
}

function Draggable({ name, index, className, children }: { name: string; index: number; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number } | null>(null);
  const offset = useRef({ x: 0, y: 0 });

  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
  };

  return (
    <div
      ref={ref}
      data-layer={name}
      title={name}
      className={`studio-object pointer-events-auto absolute cursor-grab touch-none select-none active:cursor-grabbing ${className}`}
      style={{ "--d": index } as React.CSSProperties}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: offset.current.x, oy: offset.current.y };
        e.currentTarget.dataset.dragging = "";
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId || !ref.current) return;
        offset.current = { x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy };
        ref.current.style.translate = `${offset.current.x}px ${offset.current.y}px`;
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="bob size-full">{children}</div>
    </div>
  );
}
