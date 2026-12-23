import { logEntries, type LogEntry } from "@/data/log";
import { posts } from "@/data/posts";
import { experience } from "@/data/profile";
import { getCrateStats } from "@/lib/live";

export type LogItem = Omit<LogEntry, "kind"> & { kind: LogEntry["kind"] | "release" | "post" | "role" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Aug 2026" -> "2026-08-01"; null if it can't be parsed. */
function monthStart(s: string) {
  const [m, y] = s.trim().split(" ");
  const i = MONTHS.indexOf(m?.slice(0, 3));
  return i < 0 || !/^\d{4}$/.test(y ?? "") ? null : `${y}-${String(i + 1).padStart(2, "0")}-01`;
}

/**
 * The shipping log, newest first: hand-written entries, ROSFix releases from crates.io (live),
 * published posts and role start dates.
 */
export async function getLog(): Promise<LogItem[]> {
  const crate = await getCrateStats("rosfix");
  const items: LogItem[] = [
    ...logEntries,
    ...(crate?.releases ?? []).map((r) => ({
      date: r.published.slice(0, 10),
      title: `ROSFix v${r.version} released`,
      body: `Published to crates.io: cargo install rosfix --version ${r.version}`,
      href: `https://crates.io/crates/rosfix/${r.version}`,
      kind: "release" as const,
    })),
    ...posts
      .filter((p) => !p.draft && !p.url)
      .map((p) => ({ date: p.date, title: `Wrote: ${p.title}`, body: p.summary, href: `/writing/${p.slug}`, kind: "post" as const })),
    ...experience.flatMap((e) =>
      e.positions.flatMap((pos) => {
        const date = monthStart(pos.period.split("–")[0]);
        return date ? [{ date, title: `Started as ${pos.title} at ${e.company}`, body: pos.bullets[0] ?? "", href: "/experience#experience", kind: "role" as const }] : [];
      }),
    ),
  ];
  return items.sort((a, b) => b.date.localeCompare(a.date));
}
