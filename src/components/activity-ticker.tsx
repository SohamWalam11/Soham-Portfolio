import { getCrateStats, getDevtoPosts, getLastPush, timeAgo } from "@/lib/live";
import { profile } from "@/data/profile";

/** A thin strip of recent activity under the header, from public APIs (refreshed daily). */
export async function ActivityTicker() {
  const [crate, push, posts] = await Promise.all([
    getCrateStats("rosfix"),
    getLastPush(profile.githubUsername),
    getDevtoPosts(new URL(profile.devto).pathname.slice(1)),
  ]);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];

  const items = [
    crate && { dot: "bg-emerald-500", text: `ROSFix v${crate.version} released ${timeAgo(crate.updated)}`, href: "https://crates.io/crates/rosfix" },
    push && { dot: "bg-sky-500", text: `Pushed to ${push.name} ${timeAgo(push.pushed_at)}`, href: push.html_url },
    latest?.url && { dot: "bg-violet-500", text: `Wrote “${latest.title}” ${timeAgo(latest.date)}`, href: latest.url },
  ].filter(Boolean) as { dot: string; text: string; href: string }[];

  if (!items.length) return null;

  return (
    <div className="border-b print:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-4 overflow-x-auto border-x px-4 py-1.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground xl:max-w-6xl">
        <span className="shrink-0 font-medium text-foreground">Activity</span>
        {items.map((i) => (
          <a key={i.text} href={i.href} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 hover:text-foreground">
            <span className={`size-1.5 rounded-full ${i.dot}`} />
            {i.text}
          </a>
        ))}
      </div>
    </div>
  );
}
