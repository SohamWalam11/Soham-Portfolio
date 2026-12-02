"use client";

import { useEffect, useState } from "react";

export function FlipText({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className="relative inline-flex overflow-hidden" aria-live="polite">
      <span key={index} className="animate-flip-in inline-block">
        {words[index]}
      </span>
    </span>
  );
}
