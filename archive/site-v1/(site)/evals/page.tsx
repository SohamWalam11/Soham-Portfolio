import type { Metadata } from "next";
import { TypedText } from "@/components/typed-text";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { Section } from "@/components/ui";
import scorecard from "@/data/ask-evals.json";

export const metadata: Metadata = {
  title: "How the chat is tested",
  description: "A public eval scorecard for the site's \"Ask about me\" chat: a golden set of questions, graded on every run.",
};

const KIND_LABEL: Record<string, string> = { fact: "Fact", unknown: "Not on the site", "off-topic": "Off-topic" };

function pct(n: { passed: number; total: number }) {
  return n.total ? Math.round((n.passed / n.total) * 100) : 0;
}

/** Public scorecard for the "Ask about me" chat. Data: src/data/ask-evals.json, written by `npm run eval:ask`. */
export default function EvalsPage() {
  const tiles = [
    { label: "Overall", n: scorecard.overall, note: "questions passed" },
    { label: "Facts", n: scorecard.fact, note: "answer states the expected fact" },
    { label: "Says \"I don't know\"", n: scorecard.unknown, note: "when the answer isn't on the site" },
    { label: "Declines off-topic", n: scorecard.offTopic, note: "questions not about Soham" },
    { label: "Cites sources", n: scorecard.cited, note: "factual answers with a source link" },
  ];
  const runAt = new Date(scorecard.runAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

  return (
    <>
      <div className="space-y-3 p-4">
        <h1 className="text-2xl font-semibold tracking-tight"><TypedText text="How the chat is tested" always /></h1>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          The &quot;Ask about me&quot; chat answers from this site&apos;s own content using hybrid retrieval (Gemini embeddings plus BM25) and Gemini. To check it, a golden set of{" "}
          {scorecard.overall.total} questions runs against the live endpoint. Factual questions must state the expected fact; questions the site can&apos;t answer must get &quot;I don&apos;t know&quot;; off-topic questions must be declined.
          Grading is plain string matching, so a pass can&apos;t be talked into.
        </p>
        <p className="font-mono text-xs text-muted-foreground">Last run {runAt} IST</p>
      </div>

      <div className="grid grid-cols-2 border-y sm:grid-cols-5">
        {tiles.map((t, i) => (
          <div key={t.label} className={`border-b p-4 sm:border-b-0 ${i % 2 === 0 ? "border-r" : ""} ${i < tiles.length - 1 ? "sm:border-r" : ""}`}>
            <p className="font-mono text-xl font-semibold tracking-tight">
              {t.n.passed}/{t.n.total}
            </p>
            <p className="mt-1 text-xs font-medium">{t.label}</p>
            <p className="text-[11px] text-muted-foreground">
              {pct(t.n)}% · {t.note}
            </p>
          </div>
        ))}
      </div>

      <Section id="results" title="Every question and answer">
        <ul className="divide-y">
          {scorecard.results.map((r) => (
            <li key={r.q}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-4 hover:bg-muted/50">
                  {r.pass ? (
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Passed" />
                  ) : (
                    <X className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400" aria-label="Failed" />
                  )}
                  <span className="flex-1 text-sm">{r.q}</span>
                  <span className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">{KIND_LABEL[r.kind] ?? r.kind}</span>
                </summary>
                <div className="space-y-2 px-4 pb-4 pl-11 text-sm text-muted-foreground">
                  <p>{r.answer}</p>
                  {r.sources.length > 0 && (
                    <p className="flex flex-wrap gap-x-3 text-xs">
                      {r.sources.map((s) => (
                        <Link key={s.href + s.label} href={s.href} className="underline underline-offset-2 hover:text-foreground">
                          {s.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
