"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { setTool, useTool } from "@/components/studio/tool";

type Pin = { id: string; x: number; y: number; text: string; name: string; at: number; sent: boolean };
type Draft = { x: number; y: number };

const key = (path: string) => `pins:${path}`;
const load = (path: string): Pin[] => {
  try {
    return JSON.parse(localStorage.getItem(key(path)) ?? "[]");
  } catch {
    return [];
  }
};

/**
 * Comment mode (C): click anywhere to pin a note on the page. Notes are emailed to me through
 * /api/feedback and kept on the visitor's device, so their pins are still there next visit.
 * x is stored as a fraction of the page width so pins survive a resize; y in page pixels.
 */
export function Comments() {
  const pathname = usePathname();
  const tool = useTool();
  const [pins, setPins] = useState<Pin[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [width, setWidth] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setPins(load(pathname));
    setName(localStorage.getItem("pin-name") ?? "");
    setDraft(null);
    setOpen(null);
  }, [pathname]);

  useEffect(() => {
    const sync = () => setWidth(document.documentElement.clientWidth);
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  useEffect(() => {
    if (tool !== "comment") setDraft(null);
  }, [tool]);

  useEffect(() => {
    if (draft) field.current?.focus();
  }, [draft]);

  const save = (next: Pin[]) => {
    setPins(next);
    localStorage.setItem(key(pathname), JSON.stringify(next));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || text.trim().length < 5) return;
    setStatus("sending");
    localStorage.setItem("pin-name", name.trim());
    let sent = false;
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "Feedback", message: text.trim(), name: name.trim(), page: `${pathname} (comment pin)`, website: "" }),
      });
      sent = res.ok;
    } catch {
      sent = false;
    }
    const pin: Pin = { id: crypto.randomUUID(), x: draft.x, y: draft.y, text: text.trim(), name: name.trim(), at: Date.now(), sent };
    save([...pins, pin]);
    setStatus(sent ? "idle" : "error");
    setText("");
    setDraft(null);
    setOpen(pin.id);
    setTool("select");
  };

  const px = (x: number) => Math.min(Math.max(x * width, 16), width - 16);

  return (
    <>
      {tool === "comment" && (
        <div
          aria-hidden="true"
          className="comment-cursor fixed inset-0 z-40"
          onClick={(e) => {
            setOpen(null);
            setStatus("idle");
            setDraft({ x: e.pageX / document.documentElement.clientWidth, y: e.pageY });
          }}
        />
      )}

      <div className="pin-layer pointer-events-none absolute top-0 left-0 z-40">
        {pins.map((p) => (
          <div key={p.id} className="pointer-events-auto absolute" style={{ left: px(p.x), top: p.y }}>
            <button
              type="button"
              onClick={() => setOpen(open === p.id ? null : p.id)}
              aria-label={`Comment from ${p.name || "you"}`}
              aria-expanded={open === p.id}
              className="grid size-8 -translate-y-full place-items-center rounded-full rounded-bl-none bg-[#3b82f6] text-xs font-bold text-white shadow-lg ring-2 ring-white transition-transform hover:scale-110 dark:ring-neutral-900"
            >
              {(p.name || "You")[0].toUpperCase()}
            </button>
            {open === p.id && (
              <div className="absolute top-1 left-0 w-64 rounded-xl bg-white p-3 text-sm text-neutral-900 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.3)] ring-1 ring-black/5 dark:bg-neutral-800 dark:text-white dark:ring-white/10">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{p.name || "You"}</p>
                  <button type="button" onClick={() => save(pins.filter((q) => q.id !== p.id))} aria-label="Delete comment" className="rounded p-0.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                    <X className="size-3.5" />
                  </button>
                </div>
                <p className="mt-1 leading-snug whitespace-pre-wrap">{p.text}</p>
                <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                  {p.sent ? "Sent to Soham · " : "Saved on this device only · "}
                  {new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </p>
              </div>
            )}
          </div>
        ))}

        {draft && (
          <form
            onSubmit={submit}
            onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
            className="pointer-events-auto absolute z-50 w-72 rounded-2xl bg-white p-2 text-sm text-neutral-900 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.35)] ring-1 ring-black/5 dark:bg-neutral-800 dark:text-white dark:ring-white/10"
            style={{ left: Math.min(px(draft.x), width - 300), top: draft.y + 8 }}
          >
            <span className="absolute -top-2 left-2 size-4 -translate-y-full rounded-full rounded-bl-none bg-[#3b82f6] ring-2 ring-white" aria-hidden="true" />
            <label className="sr-only" htmlFor="pin-text">
              Comment
            </label>
            <textarea
              id="pin-text"
              ref={field}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              rows={3}
              maxLength={2000}
              placeholder="Leave a comment for Soham…"
              className="w-full resize-none rounded-xl bg-neutral-100 px-3 py-2 outline-none placeholder:text-neutral-500 dark:bg-neutral-900"
            />
            <div className="mt-1.5 flex items-center gap-2">
              <label className="sr-only" htmlFor="pin-name">
                Your name (optional)
              </label>
              <input
                id="pin-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                placeholder="Your name (optional)"
                className="min-w-0 flex-1 rounded-lg px-2 py-1.5 text-xs outline-none placeholder:text-neutral-500"
              />
              <button
                type="submit"
                disabled={status === "sending" || text.trim().length < 5}
                aria-label="Post comment"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-[#3b82f6] text-white transition-opacity disabled:opacity-40"
              >
                <ArrowUp className="size-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      <p role="status" className="sr-only">
        {status === "error" ? "The comment couldn't be sent, so it was saved on this device only." : ""}
      </p>
    </>
  );
}
