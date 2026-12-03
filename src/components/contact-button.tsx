"use client";

import { Mail } from "lucide-react";

/** Opens the contact sheet (components/contact-sheet.tsx). */
export function ContactButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-contact"))}
      className="flex h-8 items-center gap-1.5 rounded-md bg-foreground px-2.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
    >
      <Mail className="size-3.5" />
      <span className="hidden sm:inline">Contact</span>
    </button>
  );
}
