"use client";

import { CheckCircle2, Send } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

const KINDS = ["Suggestion", "Feedback", "Bug", "Other"] as const;
const MAX = 2000;

/** Feedback box: no sign-in. Messages are emailed privately to Soham; nothing is shown publicly. */
export function FeedbackForm() {
  const pathname = usePathname();
  const [kind, setKind] = useState<(typeof KINDS)[number]>("Suggestion");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5 || status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, message, name, email, website, page: pathname }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "Couldn't send. Please try again.");
      setStatus("sent");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center gap-2 p-8 text-center">
        <CheckCircle2 className="size-8 text-emerald-500" />
        <p className="font-medium">Thanks, your message was sent.</p>
        <p className="text-sm text-muted-foreground">{email ? "I'll reply by email if it needs an answer." : "It goes straight to my inbox."}</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-2 text-sm underline underline-offset-4">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 p-4">
      <p className="text-sm text-muted-foreground">Suggestions, feedback or a bug you spotted? Send it here. No sign-in needed, and only I can read it.</p>

      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Type of message">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${kind === k ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border focus-within:ring-2 focus-within:ring-accent">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX}
          rows={5}
          required
          placeholder="Write your message…"
          aria-label="Message"
          className="block w-full resize-y bg-transparent p-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <div className="flex justify-end border-t bg-muted/30 px-3 py-1 font-mono text-[10px] text-muted-foreground">
          {message.length}/{MAX}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          placeholder="Name (optional)"
          aria-label="Name (optional)"
          autoComplete="name"
          className="h-9 rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={120}
          placeholder="Email, if you'd like a reply (optional)"
          aria-label="Email (optional)"
          autoComplete="email"
          className="h-9 rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <input value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />

      <div className="flex items-center justify-between gap-3">
        {error ? (
          <p className="text-xs text-red-500" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={status === "sending" || message.trim().length < 5}
          className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
        >
          <Send className="size-3.5" />
          {status === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
