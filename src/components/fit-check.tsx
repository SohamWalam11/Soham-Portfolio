"use client";

import Link from "next/link";
import { Check, CircleDashed, Loader2, Minus } from "lucide-react";
import { useEffect, useState } from "react";
import type { MatchResult, Verdict } from "@/app/api/match/route";

const VERDICT: Record<Verdict, { label: string; Icon: typeof Check; className: string }> = {
  strong: { label: "Strong", Icon: Check, className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  partial: { label: "Partial", Icon: Minus, className: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  gap: { label: "Gap", Icon: CircleDashed, className: "border-edge bg-muted text-muted-foreground" },
};

/** Paste a job description; each requirement is matched to evidence on the site (see app/api/match/route.ts). */
export function FitCheck() {
  const [enabled, setEnabled] = useState(false);
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    fetch("/api/match")
      .then((r) => r.json())
      .then((d: { enabled?: boolean }) => setEnabled(Boolean(d.enabled)))
      .catch(() => setEnabled(false));
  }, []);

  if (!enabled) return null;

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jd }) });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Something went wrong.");
      else setResult(data as MatchResult);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const counts = result ? (["strong", "partial", "gap"] as const).map((v) => [v, result.items.filter((i) => i.verdict === v).length] as const) : [];

  return (
    <section className="print:hidden" aria-labelledby="fit-check-title">
      <h2 id="fit-check-title" className="mb-1 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
        Check the fit
      </h2>
      <p className="mb-2 text-xs text-muted-foreground">
        Paste a job description. Each requirement is matched to evidence on this site, with links, and gaps are listed plainly. Nothing is stored.
      </p>
      <form onSubmit={check} className="space-y-2">
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={6}
          maxLength={6000}
          placeholder="Paste the job description or its requirements section…"
          aria-label="Job description"
          className="w-full resize-y rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] text-muted-foreground">{jd.length}/6000</span>
          <button
            type="submit"
            disabled={busy || jd.trim().length < 80}
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background disabled:opacity-50"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Checking…" : "Check fit"}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3" aria-live="polite">
          <div className="rounded-md border p-3">
            <p className="text-sm font-medium">{result.role}</p>
            <p className="mt-1 text-sm text-muted-foreground">{result.summary}</p>
            <p className="mt-2 flex flex-wrap gap-1.5">
              {counts.map(([v, n]) => {
                const { label, Icon, className } = VERDICT[v];
                return (
                  <span key={v} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${className}`}>
                    <Icon className="size-3" /> {n} {label.toLowerCase()}
                  </span>
                );
              })}
            </p>
          </div>
          <ul className="divide-y rounded-md border">
            {result.items.map((it) => {
              const { label, Icon, className } = VERDICT[it.verdict];
              return (
                <li key={it.requirement} className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{it.requirement}</p>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${className}`}>
                      <Icon className="size-3" /> {label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{it.evidence}</p>
                  {it.sources.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                      {it.sources.map((s) => (
                        <Link key={s.href + s.label} href={s.href} className="text-muted-foreground underline underline-offset-2 hover:text-foreground">
                          {s.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">Generated from this site&apos;s content by Gemini. Check the linked evidence; a gap may just mean it isn&apos;t written up here.</p>
        </div>
      )}
    </section>
  );
}
