import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info, TriangleAlert, Wrench } from "lucide-react";
import { CountUp } from "@/components/count-up";
import type { Project } from "@/data/profile";

type Highlight = NonNullable<Project["highlights"]>[number];

/**
 * A headline number. With `how`, the number is a button that opens a receipt (native popover, no JS):
 * how it was measured and, if public, where to check it.
 */
export function Receipt({ h, id }: { h: Highlight; id: string }) {
  const number = <CountUp value={h.value} />;
  if (!h.how) return <p className="font-mono text-xl font-semibold tracking-tight">{number}</p>;
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`How "${h.value} ${h.label}" was measured`}
        className="group inline-flex items-center gap-1 rounded font-mono text-xl font-semibold tracking-tight underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid"
      >
        {number}
        <Info className="size-3.5 text-muted-foreground group-hover:text-foreground" />
      </button>
      <div
        id={id}
        popover="auto"
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border bg-background p-4 text-foreground shadow-xl backdrop:bg-black/30"
      >
        <p className="font-mono text-xs text-muted-foreground">How this was measured</p>
        <p className="mt-1 font-mono text-lg font-semibold">
          {h.value} <span className="text-sm font-normal text-muted-foreground">{h.label}</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed">{h.how}</p>
        {h.source && (
          <a href={h.source.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4">
            {h.source.label} <ArrowUpRight className="size-3.5" />
          </a>
        )}
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className="mt-3 block text-xs text-muted-foreground hover:text-foreground">
          Close
        </button>
      </div>
    </>
  );
}

/** Eval cards: setup, before/after metrics, and what didn't work. */
export function EvalCards({ evals }: { evals: NonNullable<Project["evals"]> }) {
  return (
    <div className="divide-y">
      {evals.map((e) => (
        <div key={e.title} className="space-y-3 p-4">
          <div>
            <h3 className="font-semibold">{e.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{e.setup}</p>
          </div>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left font-mono text-[11px] text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-normal">Metric</th>
                  <th className="px-3 py-2 font-normal">Baseline</th>
                  <th className="px-3 py-2 font-normal">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {e.metrics.map((m) => (
                  <tr key={m.label}>
                    <td className="px-3 py-2">{m.label}</td>
                    <td className="px-3 py-2 font-mono text-muted-foreground">{m.before ?? "—"}</td>
                    <td className="px-3 py-2 font-mono font-semibold">
                      {m.before && <ArrowRight className="mr-1 inline size-3 text-muted-foreground" aria-hidden="true" />}
                      {m.after}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {e.failures && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                <TriangleAlert className="size-3.5" /> What didn&apos;t work
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {e.failures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          )}
          {e.href && (
            <Link href={e.href} className="inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
              Full write-up <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

/** "What broke": problem, then fix. */
export function Incidents({ incidents }: { incidents: NonNullable<Project["incidents"]> }) {
  return (
    <ol className="divide-y">
      {incidents.map((i) => (
        <li key={i.title} className="grid gap-2 p-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <h3 className="text-sm font-semibold">{i.title}</h3>
          <div className="space-y-1.5 text-sm">
            <p className="flex gap-2 text-muted-foreground">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-label="Problem" />
              {i.problem}
            </p>
            <p className="flex gap-2">
              <Wrench className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Fix" />
              {i.fix}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
