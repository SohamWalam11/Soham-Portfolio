"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Adds `is-in` once the block scrolls into view, so its `.word` children (each with a `--i`
 * index) appear one after another, like typing; `step` is the delay between them. See
 * .reveal-words in globals.css. `label` gives letter-split text a readable accessible name.
 */
export function Reveal({
  children,
  className = "",
  step,
  as: Tag = "div",
  id,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  step?: number;
  as?: "div" | "p" | "h1" | "h2" | "h3" | "span" | "li";
  id?: string;
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as React.Ref<never>}
      id={id}
      aria-label={label}
      className={`reveal-words ${inView ? "is-in" : ""} ${className}`}
      style={step ? ({ "--step": `${step}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
