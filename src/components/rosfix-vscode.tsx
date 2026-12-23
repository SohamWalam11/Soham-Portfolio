"use client";

import { useState } from "react";

/**
 * A mock VS Code window with the rosfix extension: squiggles on two silent misconfigurations,
 * the rule's hover, quick fixes, the Problems panel and the status bar count. Messages follow
 * rosfix's real output (P003 parameter typo, P004 integer written for a double).
 */

type Issue = {
  id: string;
  line: number;
  rule: string;
  severity: "warning" | "error";
  /** Text on the line before and after the underlined part. */
  before: string;
  bad: string;
  good: string;
  after: string;
  message: string;
  fix: string;
};

const ISSUES: Issue[] = [
  {
    id: "deadzon",
    line: 3,
    rule: "P003",
    severity: "warning",
    before: "    ",
    bad: "deadzon",
    good: "deadzone",
    after: ": 0.05",
    message: "`deadzon` is not declared by node `/joy_node`. The value is silently dropped.",
    fix: "Rename to `deadzone`",
  },
  {
    id: "freq",
    line: 6,
    rule: "P004",
    severity: "error",
    before: "    controller_frequency: ",
    bad: "20",
    good: "20.0",
    after: "",
    message: "`controller_frequency` is declared as a double; the integer `20` crashes controller_server at startup.",
    fix: "Write `20.0`",
  },
];

const LINES = ["joy_node:", "  ros__parameters:", null, "", "controller_server:", "  ros__parameters:", null, "    use_sim_time: true"];

export function RosfixVscode() {
  const [fixed, setFixed] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<string | null>(null);
  const open_issues = ISSUES.filter((i) => !fixed[i.id]);

  const apply = (id: string) => {
    setFixed((f) => ({ ...f, [id]: true }));
    setOpen(null);
  };

  let issueIdx = 0;
  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg border bg-[#1f1f1f] font-mono text-[12px] text-zinc-200 shadow-sm">
        {/* Title bar */}
        <div className="flex items-center gap-2 border-b border-black/40 bg-[#181818] px-3 py-1.5 text-[11px] text-zinc-400">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto">params.yaml — ros2_ws</span>
        </div>
        <div className="flex min-h-64">
          {/* Explorer */}
          <div className="hidden w-40 shrink-0 border-r border-black/40 bg-[#181818] p-2 text-[11px] text-zinc-400 sm:block">
            <p className="mb-1 text-[10px] tracking-wider uppercase">Explorer</p>
            <p>▾ bringup</p>
            <p className="pl-3">launch.py</p>
            <p className="rounded bg-white/10 pl-3 text-zinc-100">
              params.yaml
              {open_issues.length > 0 && <span className="ml-1 text-amber-400">{open_issues.length}</span>}
            </p>
            <p className="pl-3">package.xml</p>
          </div>
          {/* Editor */}
          <div className="relative min-w-0 flex-1 overflow-x-auto py-2">
            {LINES.map((text, n) => {
              const issue = text === null ? ISSUES[issueIdx++] : null;
              const isFixed = issue && fixed[issue.id];
              return (
                <div key={n} className="flex leading-6">
                  <span className="w-9 shrink-0 pr-3 text-right text-zinc-600 select-none">{n + 1}</span>
                  <span className="whitespace-pre">
                    {issue ? (
                      <>
                        {issue.before}
                        <button
                          type="button"
                          onClick={() => !isFixed && setOpen(open === issue.id ? null : issue.id)}
                          className={`whitespace-pre ${isFixed ? "cursor-text text-emerald-300 transition-colors" : `cursor-pointer underline decoration-wavy underline-offset-4 ${issue.severity === "error" ? "decoration-red-500" : "decoration-amber-400"}`}`}
                          aria-label={isFixed ? undefined : `${issue.rule}: ${issue.message} Show quick fix`}
                        >
                          {isFixed ? issue.good : issue.bad}
                        </button>
                        {issue.after}
                        {open === issue.id && (
                          <span className="absolute left-12 z-10 mt-6 block w-[min(26rem,calc(100%-3.5rem))] rounded border border-zinc-700 bg-[#252526] p-2.5 font-sans text-[12px] whitespace-normal text-zinc-200 shadow-xl">
                            <span className="block font-mono text-[11px] text-zinc-400">
                              rosfix({issue.rule}) · {issue.severity}
                            </span>
                            <span className="mt-1 block">{issue.message}</span>
                            <span className="mt-2 flex gap-2">
                              <button type="button" onClick={() => apply(issue.id)} className="rounded bg-[#0078d4] px-2 py-0.5 text-white hover:bg-[#1a8ae0]">
                                💡 Quick Fix: {issue.fix.replace(/`/g, "")}
                              </button>
                              <button type="button" onClick={() => setOpen(null)} className="rounded px-2 py-0.5 text-zinc-400 hover:bg-white/10">
                                Close
                              </button>
                            </span>
                          </span>
                        )}
                      </>
                    ) : (
                      text
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        {/* Problems panel */}
        <div className="border-t border-black/40 bg-[#181818] px-3 py-2 text-[11px]">
          <p className="mb-1 text-[10px] tracking-wider text-zinc-400 uppercase">Problems {open_issues.length > 0 && <span className="ml-1 rounded-full bg-zinc-700 px-1.5">{open_issues.length}</span>}</p>
          {open_issues.length === 0 ? (
            <p className="text-emerald-400">No problems. Both fixes were verified against the whole workspace before writing.</p>
          ) : (
            open_issues.map((i) => (
              <button key={i.id} type="button" onClick={() => setOpen(i.id)} className="block w-full truncate text-left hover:bg-white/5">
                <span className={i.severity === "error" ? "text-red-400" : "text-amber-400"}>{i.severity === "error" ? "⊗" : "⚠"}</span>{" "}
                {i.message.replace(/`/g, "")} <span className="text-zinc-500">rosfix({i.rule}) [Ln {i.line}]</span>
              </button>
            ))
          )}
        </div>
        {/* Status bar */}
        <div className="flex items-center gap-3 bg-[#0078d4] px-3 py-0.5 text-[11px] text-white">
          <span>⎇ main</span>
          <span>rosfix: {open_issues.length === 0 ? "✓ clean" : `${open_issues.length} problem${open_issues.length > 1 ? "s" : ""}`}</span>
          <span className="ml-auto hidden sm:inline">YAML · ROS 2 Jazzy</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => setFixed({ deadzon: true, freq: true })}
          disabled={open_issues.length === 0}
          className="rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"
        >
          rosfix: Fix all
        </button>
        <button type="button" onClick={() => { setFixed({}); setOpen(null); }} className="rounded-md border px-2.5 py-1 hover:bg-muted">
          Reset
        </button>
        <span className="self-center text-muted-foreground">Click a squiggle for the hover and quick fix.</span>
      </div>
    </div>
  );
}
