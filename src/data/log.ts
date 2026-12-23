// Hand-written entries for the shipping log (/log and /log/feed.xml). ROSFix releases (crates.io),
// published posts and role start dates are added automatically (see src/lib/log.ts).
// Keep entries short, dated and factual: a headline plus one or two sentences.

export type LogEntry = { date: string; title: string; body: string; href?: string; kind: "ship" | "oss" | "award" | "note" };

export const logEntries: LogEntry[] = [
  {
    date: "2026-12-01",
    title: "JREE production numbers",
    body: "Between August and December 2026 JREE served 4 colleges, examined 4,528 students and scored 4,340 answers across 215 AI interviews.",
    href: "/projects/jree",
    kind: "ship",
  },
  {
    date: "2026-05-11",
    title: "HackerRank Orchestrate: 16th place",
    body: "Built and submitted an AI agent for HackerRank Orchestrate May 2026 and placed 16th.",
    href: "/awards",
    kind: "award",
  },
  {
    date: "2026-02-20",
    title: "Roboflow Supervision PR merged",
    body: "HEX↔RGBA color conversion utilities, validation APIs, docs and unit tests, merged as Supervision #1988.",
    href: "https://github.com/roboflow/supervision/pull/1988",
    kind: "oss",
  },
];
