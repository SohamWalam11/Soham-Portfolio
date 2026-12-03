"use client";

import { useEffect, useState } from "react";

/**
 * First-visit intro over the cover: types the name and title, then fades out. Once per browser
 * session; skipped by any click or key, and never shown when reduced motion is preferred.
 */
export function IntroOverlay({ name, title }: { name: string; title: string }) {
  const [phase, setPhase] = useState<"off" | "typing" | "fading">("off");
  const [typed, setTyped] = useState(0);
  const full = `${name} — ${title}`;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("intro-seen")) return;
    sessionStorage.setItem("intro-seen", "1");
    setPhase("typing");
  }, []);

  useEffect(() => {
    if (phase !== "typing") return;
    if (typed >= full.length) {
      const t = setTimeout(() => setPhase("fading"), 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTyped((n) => n + 1), typed < name.length ? 70 : 28);
    return () => clearTimeout(t);
  }, [phase, typed, full.length, name.length]);

  useEffect(() => {
    if (phase === "off") return;
    const skip = () => setPhase("fading");
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    if (phase === "fading") {
      const t = setTimeout(() => setPhase("off"), 450);
      return () => clearTimeout(t);
    }
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [phase]);

  if (phase === "off") return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 grid place-items-center bg-background/80 backdrop-blur-[2px] transition-opacity duration-[450ms] ${phase === "fading" ? "opacity-0" : "opacity-100"}`}
    >
      <p className="font-mono text-sm sm:text-base">
        <span className="font-semibold text-foreground">{full.slice(0, Math.min(typed, name.length))}</span>
        <span className="text-muted-foreground">{full.slice(name.length, typed)}</span>
        <span className="ml-0.5 inline-block w-2 animate-pulse bg-accent">&nbsp;</span>
      </p>
    </div>
  );
}
