"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Types its text in with a caret, like the cursor headline.
 * - Default: types the first time it scrolls into view; text already on screen at load stays as rendered.
 * - `always`: types on mount even when on screen (page titles, the cover's role line), after `delay` ms.
 * The full text is always there for layout (invisible copy) and for screen readers (sr-only copy);
 * reduced motion skips the effect.
 */
export function TypedText({ text, speed = 28, always = false, delay = 0 }: { text: string; speed?: number; always?: boolean; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(always ? 0 : text.length);
  const [caret, setCaret] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text.length);
      return;
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    let wait: ReturnType<typeof setTimeout> | undefined;
    let hideCaret: ReturnType<typeof setTimeout> | undefined;
    const type = () => {
      setCaret(true);
      let n = 0;
      timer = setInterval(() => {
        n++;
        setShown(n);
        if (n >= text.length) {
          clearInterval(timer);
          hideCaret = setTimeout(() => setCaret(false), 900);
        }
      }, speed);
    };

    if (always) {
      setShown(0);
      wait = setTimeout(type, delay);
      return () => {
        clearTimeout(wait);
        clearInterval(timer);
        clearTimeout(hideCaret);
      };
    }

    if (el.getBoundingClientRect().top < window.innerHeight) return; // visible at load: leave it
    setShown(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        wait = setTimeout(type, delay);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(wait);
      clearInterval(timer);
      clearTimeout(hideCaret);
      setShown(text.length);
    };
  }, [text, speed, always, delay]);

  return (
    <span ref={ref} className="relative inline-block max-w-full">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0 whitespace-pre-wrap">
        {text.slice(0, shown)}
        {caret && <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] animate-[studio-blink_1s_steps(1)_infinite] bg-accent" />}
      </span>
    </span>
  );
}
