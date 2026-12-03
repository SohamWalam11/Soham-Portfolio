"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animates the number inside a value like "4,528", "35.9k+", "96.3%" or "0.24 s" from 0 when it
 * scrolls into view, keeping the prefix, suffix, decimals and thousands separators. Values
 * without a number (or with reduced motion) render as-is.
 */
export function CountUp({ value, duration = 900 }: { value: string; duration?: number }) {
  const m = value.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, prefix, num, suffix] = m;
    const target = Number(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const commas = num.includes(",");
    const format = (n: number) => {
      const fixed = n.toFixed(decimals);
      return prefix + (commas ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: decimals }) : fixed) + suffix;
    };
    setShown(format(0));
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          setShown(format(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // value is the only input; m is derived from it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
