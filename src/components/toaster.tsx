"use client";

import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ToastKind } from "@/lib/toast";

type Item = { id: number; message: string; kind: ToastKind };
const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const COLOR = { success: "text-emerald-500", error: "text-red-500", info: "text-accent" };

/** Renders toasts sent with toast() from lib/toast. Up to three at a time, each for 2.4 s. */
export function Toaster() {
  const [items, setItems] = useState<Item[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let id = 0;
    function onToast(e: Event) {
      const { message, kind } = (e as CustomEvent<{ message: string; kind: ToastKind }>).detail;
      const item = { id: ++id, message, kind };
      setItems((list) => [...list.slice(-2), item]);
      setTimeout(() => setItems((list) => list.filter((i) => i.id !== item.id)), 2400);
    }
    window.addEventListener("site-toast", onToast);
    return () => window.removeEventListener("site-toast", onToast);
  }, []);

  if (!mounted) return null;
  return createPortal(
    <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-[120] flex -translate-x-1/2 flex-col items-center gap-2 sm:bottom-6">
      {items.map((t) => {
        const Icon = ICON[t.kind];
        return (
          <div key={t.id} role="status" className="animate-toast-in flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm shadow-lg">
            <Icon className={`size-4 ${COLOR[t.kind]}`} />
            {t.message}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
