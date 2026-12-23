"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Source = { label: string; href: string };
type Passage = { n: number; title: string; source: string; score: number; cited: boolean };
type Turn = { role: "user" | "assistant"; content: string; sources?: Source[]; context?: Passage[] };

const SUGGESTIONS = ["What is ROSFix?", "What did he build at EduBridge?", "Which hackathons has he won?"];

/** Floating "Ask about me" chat. Hidden unless the server has an API key configured. */
export function AskWidget() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ask")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => setEnabled(Boolean(d.enabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [turns, loading]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || loading) return;
    const next: Turn[] = [...turns, { role: "user", content: q }];
    setTurns(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }),
      });
      const data = (await res.json()) as { answer?: string; sources?: Source[]; context?: Passage[]; error?: string };
      if (!res.ok || !data.answer) throw new Error(data.error || "Something went wrong.");
      setTurns([...next, { role: "assistant", content: data.answer, sources: data.sources, context: data.context }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setTurns(turns); // drop the unanswered question so the history stays valid
    } finally {
      setLoading(false);
    }
  }

  if (!enabled) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-4 bottom-20 sm:bottom-4 z-50 flex items-center gap-2 rounded-full border bg-background px-4 py-2.5 text-sm font-medium shadow-lg transition-colors hover:bg-muted"
        >
          <MessageCircle className="size-4" />
          Ask about me
        </button>
      )}
      {open && (
        <div role="dialog" aria-label="Ask about Soham" className="fixed right-4 bottom-20 sm:bottom-4 z-50 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border bg-background shadow-2xl">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <div>
              <p className="text-sm font-medium">Ask about Soham</p>
              <p className="text-[11px] text-muted-foreground">
                Answers come only from this site. AI can make mistakes.{" "}
                <a href="/evals" className="underline underline-offset-2 hover:text-foreground">
                  How it&apos;s tested
                </a>
              </p>
            </div>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted">
              <X className="size-4" />
            </button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {turns.length === 0 && (
              <div className="space-y-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="block w-full rounded-md border px-3 py-2 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {turns.map((t, i) => (
              <div key={i} className={t.role === "user" ? "ml-8" : "mr-8"}>
                <p className={t.role === "user" ? "rounded-lg bg-foreground px-3 py-2 text-background" : "rounded-lg bg-muted px-3 py-2"}>{t.content}</p>
                {t.sources && t.sources.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    <span className="text-[10px] text-muted-foreground">from:</span>
                    {t.sources.map((s) => (
                      <a key={s.label} href={s.href} className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground">
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
                {t.context && t.context.length > 0 && (
                  <details className="mt-1.5 text-[11px] text-muted-foreground">
                    <summary className="cursor-pointer select-none hover:text-foreground">How this was answered ({t.context.length} passages retrieved)</summary>
                    <ol className="mt-1 space-y-0.5 rounded-md border p-2">
                      {t.context.map((p) => (
                        <li key={p.n} className={`flex justify-between gap-2 ${p.cited ? "text-foreground" : ""}`}>
                          <span className="truncate">
                            [{p.n}] {p.title}
                            {p.cited && " ✓"}
                          </span>
                          <span className="shrink-0 font-mono">{p.score.toFixed(2)}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-1">Hybrid search: Gemini embeddings + keyword (BM25). ✓ = cited in the answer.</p>
                  </details>
                )}
              </div>
            ))}
            {loading && <p className="mr-8 animate-pulse rounded-lg bg-muted px-3 py-2 text-muted-foreground">Thinking…</p>}
            {error && <p className="text-xs text-red-500" role="alert">{error}</p>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2 border-t p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Ask a question…"
              aria-label="Your question"
              className="h-9 flex-1 rounded-md border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="grid size-9 place-items-center rounded-md bg-foreground text-background disabled:opacity-40">
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
