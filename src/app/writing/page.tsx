import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/ui";
import { postHref, visiblePosts } from "@/data/posts";
import { profile } from "@/data/profile";
import { getDevtoPosts } from "@/lib/live";

export const metadata: Metadata = { title: "Writing" };

export default async function WritingPage() {
  const devto = await getDevtoPosts(new URL(profile.devto).pathname.slice(1));
  const list = [...visiblePosts(), ...devto].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Section id="writing" title="Writing">
      {list.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">Posts are on the way.</p>
      ) : (
        <ul className="divide-y">
          {list.map((p) => (
            <li key={p.slug}>
              <Link
                href={postHref(p)}
                {...(p.url ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="block p-4 transition-colors hover:bg-muted/50"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold">
                    {p.title}
                    {p.url && <ArrowUpRight className="ml-1 inline size-3.5 align-baseline text-muted-foreground" aria-label="(opens in new tab)" />}
                    {p.draft && <span className="ml-2 rounded border px-1 align-middle font-mono text-[10px] text-amber-600">DRAFT</span>}
                  </h3>
                  <time dateTime={p.date} className="shrink-0 font-mono text-xs text-muted-foreground">
                    {new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
                  </time>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <a
        href={profile.devto}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 border-t p-4 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
      >
        More on dev.to <ArrowUpRight className="size-3.5" />
      </a>
    </Section>
  );
}
