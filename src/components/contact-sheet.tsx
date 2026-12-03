"use client";

import { CalendarDays, Copy, FileText, Mail, MessageSquareText, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/lib/toast";

/**
 * Slide-up contact panel. Opened by any element dispatching the "open-contact" event
 * (header button, command menu, socials). Booking shows only when a calendar link is set.
 */
export function ContactSheet({ email, resume, calLink, feedback }: { email: string; resume: string; calLink: string; feedback: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("open-contact", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-contact", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!open) return null;

  const row = "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/60";
  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Contact"
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-in w-full max-w-md rounded-t-2xl border bg-background p-4 shadow-2xl sm:rounded-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="font-semibold">Get in touch</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-8 place-items-center rounded-md hover:bg-muted">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-2">
          <button
            type="button"
            className={row}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email);
                toast("Email copied");
              } catch {
                toast("Couldn't copy", "error");
              }
            }}
          >
            <Copy className="size-4 text-muted-foreground" />
            <span className="flex-1">
              <span className="block text-sm font-medium">Copy email</span>
              <span className="block text-xs text-muted-foreground">{email}</span>
            </span>
          </button>
          <a href={`mailto:${email}`} className={row}>
            <Mail className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">Write an email</span>
          </a>
          {calLink && (
            <a href={calLink} target="_blank" rel="noopener noreferrer" className={row}>
              <CalendarDays className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Book a call</span>
            </a>
          )}
          {resume && (
            <a href={resume} download="Soham_Walam_Resume.pdf" className={row}>
              <FileText className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Download resume</span>
            </a>
          )}
          {feedback && (
            <a href="/#feedback" onClick={() => setOpen(false)} className={row}>
              <MessageSquareText className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Send feedback or a suggestion</span>
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
