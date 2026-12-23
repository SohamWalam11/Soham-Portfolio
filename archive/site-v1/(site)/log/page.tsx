import type { Metadata } from "next";
import { TypedText } from "@/components/typed-text";
import Link from "next/link";
import { ArrowUpRight, Rss } from "lucide-react";
import { getLog, type LogItem } from "@/lib/log";

export const metadata: Metadata = {
  title: "Shipping log",
  description: "Releases, merged pull requests, write-ups and milestones, newest first.",
  alternates: { types: { "application/rss+xml": "/log/feed.xml" } },
};

export const revalidate = 86400; // crates.io releases refresh daily

const KIND: Record<LogItem["kind"], string> = { ship: "Shipped", release: "Release", oss: "Open source", post: "Writing", award: "Award", role: "Role", note: "Note" };

/** Shipping log: one dated line per release, merge, post or milestone. */
export default async function LogPage() {
  const items = await getLog();
  const byMonth = Map.groupBy(items, (i) => i.date.slice(0, 7));

  return (
    <>
      <div className="flex items-start justify-between gap-3 p-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight"><TypedText text="Shipping log" always /></h1>
          <p className="mt-1 text-[15px] text-muted-foreground">Releases, merged pull requests, write-ups and milestones, newest first.</p>
        </div>
        <a href="/log/feed.xml" className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs hover:bg-muted">
          <Rss className="size-3.5" /> RSS
        </a>
      </div>
      {[...byMonth].map(([month, entries]) => (
        <section key={month} className="border-t">
          <h2 className="px-4 pt-4 font-mono text-xs text-muted-foreground">
            {new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}
          </h2>
          <ol className="divide-y">
            {entries.map((e) => {
              const external = e.href?.startsWith("http");
              const title = (
                <span className="inline-flex items-center gap-1 font-medium">
                  {e.title}
                  {external && <ArrowUpRight className="size-3.5 text-muted-foreground" />}
                </span>
              );
              return (
                <li key={`${e.date}-${e.title}`} className="grid gap-1 p-4 sm:grid-cols-[6rem_1fr] sm:gap-4">
                  <span className="font-mono text-xs text-muted-foreground">
                    {e.date.slice(5)} · {KIND[e.kind]}
                  </span>
                  <div>
                    {e.href ? (
                      external ? (
                        <a href={e.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                          {title}
                        </a>
                      ) : (
                        <Link href={e.href} className="underline-offset-4 hover:underline">
                          {title}
                        </Link>
                      )
                    ) : (
                      title
                    )}
                    {e.body && <p className="mt-0.5 text-sm text-muted-foreground">{e.body}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}
