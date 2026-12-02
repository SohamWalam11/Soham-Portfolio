"use client";

import { ArrowRight, Command, Copy, FileText, Moon, Search, Shuffle, TerminalSquare } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type CommandItem = {
  group: string;
  label: string;
  /** Internal path, external URL, or a built-in action. */
  href?: string;
  action?: "copy-email" | "toggle-theme" | "copy" | "random-project" | "open-terminal";
  /** Text for the "copy" action. */
  value?: string;
};

export function CommandMenu({ items, email }: { items: CommandItem[]; email: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    // Other components (e.g. the "/" shortcut) can open the menu with this event.
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-menu", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-menu", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => `${i.group} ${i.label}`.toLowerCase().includes(q)) : items;
  }, [items, query]);

  function flash(message: string) {
    setToast(message);
    setTimeout(() => setToast(""), 1800);
  }

  async function run(item: CommandItem) {
    setOpen(false);
    if (item.action === "copy-email") {
      try {
        await navigator.clipboard.writeText(email);
        flash("Email copied");
      } catch {
        flash("Couldn't copy");
      }
    } else if (item.action === "copy" && item.value) {
      try {
        await navigator.clipboard.writeText(item.value);
        flash("Copied");
      } catch {
        flash("Couldn't copy");
      }
    } else if (item.action === "random-project") {
      const choices = items.filter((i) => i.group === "Projects" && i.href);
      const pick = choices[Math.floor(Math.random() * choices.length)];
      if (pick?.href) router.push(pick.href);
    } else if (item.action === "open-terminal") {
      window.dispatchEvent(new Event("open-terminal"));
    } else if (item.action === "toggle-theme") {
      setTheme(resolvedTheme === "dark" ? "light" : "dark");
    } else if (item.href?.startsWith("/") && !item.href.endsWith(".pdf")) {
      router.push(item.href);
    } else if (item.href) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      run(results[active]);
    }
  }

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="flex h-8 items-center gap-2 rounded-md border px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden items-center gap-0.5 font-mono text-[10px] sm:flex">
          <Command className="size-2.5" />K
        </kbd>
      </button>

      {/* Portal to <body>: the header uses backdrop-blur, which would otherwise trap this
          full-screen overlay inside the header's box. */}
      {open && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-[15vh] backdrop-blur-sm"
          onMouseDown={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
            className="w-full max-w-lg overflow-hidden rounded-xl border bg-background shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b px-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder="Type a command or search…"
                aria-label="Search commands"
                className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="rounded border px-1 font-mono text-[10px] text-muted-foreground">Esc</kbd>
            </div>
            <ul role="listbox" className="max-h-80 overflow-y-auto p-1">
              {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No results.</li>}
              {results.map((item, i) => {
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                const Icon = item.action === "copy-email" || item.action === "copy" ? Copy : item.action === "random-project" ? Shuffle : item.action === "open-terminal" ? TerminalSquare : item.action === "toggle-theme" ? Moon : item.href?.endsWith(".pdf") ? FileText : ArrowRight;
                return (
                  <li key={`${item.group}-${item.label}`}>
                    {showGroup && <p className="px-2 pt-2 pb-1 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{item.group}</p>}
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => run(item)}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm ${i === active ? "bg-muted" : ""}`}
                    >
                      <Icon className="size-3.5 text-muted-foreground" />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>,
        document.body,
      )}

      {toast &&
        createPortal(
          <div role="status" className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-md border bg-background px-3 py-2 text-sm shadow-lg">
            {toast}
          </div>,
          document.body,
        )}
    </>
  );
}
