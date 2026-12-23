"use client";

import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const GO: Record<string, { href: string; label: string }> = {
  o: { href: "/overview", label: "Overview" },
  e: { href: "/experience", label: "Experience" },
  p: { href: "/projects", label: "Projects" },
  a: { href: "/awards", label: "Awards" },
  w: { href: "/writing", label: "Writing" },
  r: { href: "/recruiter", label: "Recruiter view" },
};

const HELP: [string, string][] = [
  ["?", "Show this help"],
  ["/  or  Ctrl K", "Search and commands"],
  ["`", "Open the terminal"],
  ["t", "Toggle light / dark"],
  ...Object.entries(GO).map(([k, v]) => [`g then ${k}`, `Go to ${v.label}`] as [string, string]),
];

/** Site-wide keyboard shortcuts. Ignored while typing in a field. */
export function Shortcuts() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [help, setHelp] = useState(false);
  const pendingG = useRef(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return setHelp(false);
      if (pendingG.current && Date.now() - pendingG.current < 1200) {
        pendingG.current = 0;
        const dest = GO[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          setHelp(false);
          router.push(dest.href);
        }
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setHelp((h) => !h);
      } else if (e.key === "/") {
        e.preventDefault();
        window.dispatchEvent(new Event("open-command-menu"));
      } else if (e.key === "g") {
        pendingG.current = Date.now();
      } else if (e.key === "t") {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, resolvedTheme, setTheme]);

  if (!help) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onClick={() => setHelp(false)}>
      <div role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl border bg-background p-4 shadow-2xl">
        <p className="mb-3 text-sm font-semibold">Keyboard shortcuts</p>
        <ul className="space-y-1.5 text-sm">
          {HELP.map(([k, v]) => (
            <li key={k} className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">{v}</span>
              <kbd className="rounded border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px]">{k}</kbd>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-muted-foreground">Press Esc or ? to close.</p>
      </div>
    </div>
  );
}
