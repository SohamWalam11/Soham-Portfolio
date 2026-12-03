"use client";

import { Copy, ExternalLink, MousePointerClick, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/lib/toast";

type Menu = { x: number; y: number; href: string; label: string };

/**
 * Custom right-click menu for any element with `data-context-href` (and optional
 * `data-context-label`): open, open in a new tab, copy link, share. Other right-clicks
 * keep the browser's own menu.
 */
export function ContextMenu() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onContext(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-context-href]");
      if (!el) return;
      e.preventDefault();
      const href = new URL(el.dataset.contextHref!, location.href).href;
      setMenu({ x: Math.min(e.clientX, innerWidth - 220), y: Math.min(e.clientY, innerHeight - 180), href, label: el.dataset.contextLabel || "this page" });
    }
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("contextmenu", onContext);
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("contextmenu", onContext);
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (menu) ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [menu]);

  if (!menu) return null;
  const internal = new URL(menu.href).origin === location.origin;
  const items = [
    {
      icon: MousePointerClick,
      label: "Open",
      run: () => (internal ? router.push(new URL(menu.href).pathname) : window.open(menu.href, "_blank", "noopener,noreferrer")),
    },
    { icon: ExternalLink, label: "Open in new tab", run: () => window.open(menu.href, "_blank", "noopener,noreferrer") },
    {
      icon: Copy,
      label: "Copy link",
      run: async () => {
        try {
          await navigator.clipboard.writeText(menu.href);
          toast("Link copied");
        } catch {
          toast("Couldn't copy", "error");
        }
      },
    },
    ...(typeof navigator !== "undefined" && "share" in navigator
      ? [{ icon: Share2, label: "Share…", run: () => navigator.share({ title: menu.label, url: menu.href }).catch(() => {}) }]
      : []),
  ];

  return createPortal(
    <div
      ref={ref}
      role="menu"
      aria-label={`Actions for ${menu.label}`}
      className="animate-toast-in fixed z-[130] w-52 overflow-hidden rounded-lg border bg-background p-1 text-sm shadow-xl"
      style={{ left: menu.x, top: menu.y }}
      onClick={(e) => e.stopPropagation()}
    >
      <p className="truncate px-2 py-1 font-mono text-[10px] text-muted-foreground">{menu.label}</p>
      {items.map((i) => (
        <button
          key={i.label}
          type="button"
          role="menuitem"
          onClick={() => {
            i.run();
            setMenu(null);
          }}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted focus:bg-muted focus:outline-none"
        >
          <i.icon className="size-3.5 text-muted-foreground" />
          {i.label}
        </button>
      ))}
    </div>,
    document.body,
  );
}
