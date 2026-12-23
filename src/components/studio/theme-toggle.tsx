"use client";

import { useTheme } from "next-themes";
import { Contrast } from "lucide-react";

/** Square light/dark switch in the top-right corner. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Switch between light and dark"
      className="fixed top-5 right-5 z-50 grid size-9 place-items-center rounded-[10px] bg-neutral-900 text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-transform hover:scale-105 active:scale-95 print:hidden"
    >
      <Contrast className="size-4" />
    </button>
  );
}
