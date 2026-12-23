import { getCrateStats, getDevtoPosts, getLastPush, timeAgo } from "@/lib/live";
import { profile } from "@/data/profile";

/** A thin strip of recent activity under the header, from public APIs (refreshed daily). */
export async function ActivityTicker() {
  const [crate, hostbound, push, posts] = await Promise.all([
    getCrateStats("rosfix"),
    getCrateStats("hostbound"),
    getLastPush(profile.githubUsername),
    getDevtoPosts(new URL(profile.devto).pathname.slice(1)),
  ]);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];

  const items = [
    crate && { dot: "bg-emerald-500", text: `ROSFix v${crate.version} released ${timeAgo(crate.updated)}`, href: "https://crates.io/crates/rosfix" },
    hostbound && { dot: "bg-amber-500", text: `HostBound v${hostbound.version} released ${timeAgo(hostbound.updated)}`, href: "https://crates.io/crates/hostbound" },
    push && { dot: "bg-sky-500", text: `Pushed to ${push.name} ${timeAgo(push.pushed_at)}`, href: push.html_url },
    latest?.url && { dot: "bg-violet-500", text: `Wrote “${latest.title}” ${timeAgo(latest.date)}`, href: latest.url },
  ].filter(Boolean) as { dot: string; text: string; href: string }[];

  if (!items.length) return null;

  return (
    <div className="border-b print:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-4 overflow-hidden border-x px-4 py-1.5 font-mono text-[11px] whitespace-nowrap text-muted-foreground xl:max-w-6xl">
        <span className="relative z-10 shrink-0 bg-background pr-2 font-medium text-foreground">Activity</span>
        {/* Phones: a slow marquee. The list is doubled for a seamless loop; touch or hover pauses it. */}
        <div className="marquee flex w-max animate-[marquee_28s_linear_infinite] gap-4 hover:[animation-play-state:paused] active:[animation-play-state:paused] sm:animate-none">
          {[0, 1].map((copy) => (
            <div key={copy} className={`flex gap-4 ${copy ? "sm:hidden" : ""}`} aria-hidden={copy ? true : undefined}>
              {items.map((i) => (
                <a
                  key={i.text}
                  href={i.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={copy ? -1 : undefined}
                  className="inline-flex shrink-0 items-center gap-1.5 hover:text-foreground"
                >
                  <span className={`size-1.5 rounded-full ${i.dot}`} />
                  {i.text}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
