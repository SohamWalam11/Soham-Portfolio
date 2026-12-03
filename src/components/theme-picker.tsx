"use client";

import { Contrast } from "lucide-react";
import { useEffect, useState } from "react";

const ACCENTS = [
  { id: "blue", label: "Blue", swatch: "oklch(0.62 0.19 259.8)" },
  { id: "emerald", label: "Emerald", swatch: "oklch(0.6 0.15 160)" },
] as const;

/** Accent colour and high-contrast switch, remembered in localStorage. */
export function ThemePicker() {
  const [accent, setAccent] = useState("blue");
  const [high, setHigh] = useState(false);

  useEffect(() => {
    setAccent(document.documentElement.dataset.accent ?? "blue");
    setHigh(document.documentElement.dataset.contrast === "high");
  }, []);

  function pickAccent(id: string) {
    setAccent(id);
    if (id === "blue") {
      delete document.documentElement.dataset.accent;
      localStorage.removeItem("accent");
    } else {
      document.documentElement.dataset.accent = id;
      localStorage.setItem("accent", id);
    }
  }

  function toggleContrast() {
    const next = !high;
    setHigh(next);
    if (next) {
      document.documentElement.dataset.contrast = "high";
      localStorage.setItem("contrast", "high");
    } else {
      delete document.documentElement.dataset.contrast;
      localStorage.removeItem("contrast");
    }
  }

  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span>Accent</span>
      <div className="flex gap-1.5" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={accent === a.id}
            aria-label={a.label}
            title={a.label}
            onClick={() => pickAccent(a.id)}
            className={`size-4 rounded-full ring-offset-2 ring-offset-background transition ${accent === a.id ? "ring-2 ring-foreground" : "ring-1 ring-edge"}`}
            style={{ background: a.swatch }}
          />
        ))}
      </div>
      <button type="button" onClick={toggleContrast} aria-pressed={high} className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 ${high ? "border-foreground text-foreground" : "hover:text-foreground"}`}>
        <Contrast className="size-3" /> High contrast
      </button>
    </div>
  );
}
