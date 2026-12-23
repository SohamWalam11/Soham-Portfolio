import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StudioFooter } from "@/components/studio/chrome";
import { postHref, visiblePosts } from "@/data/posts";
import { profile } from "@/data/profile";
import { getDevtoPosts } from "@/lib/live";

export const metadata: Metadata = { title: `Writing — ${profile.name}`, description: "Notes on building and shipping AI systems, Rust tooling and exam platforms." };

export const revalidate = 86400;

export default async function Writing() {
  const devto = await getDevtoPosts(new URL(profile.devto).pathname.slice(1));
  const list = [...visiblePosts(), ...devto].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <main id="main" className="mx-auto max-w-3xl px-5 pt-28">
        <header className="studio-in">
          <h1 data-layer="Title" className="text-[40px] leading-none font-medium tracking-[-0.035em]">
            Writing
          </h1>
          <p className="mt-3 text-[19px] text-muted-foreground">What I learned shipping things, written down.</p>
        </header>
        <ul className="studio-in mt-12 divide-y divide-edge border-y border-edge" style={{ "--d": 1 } as React.CSSProperties}>
          {list.length === 0 && <li className="py-5 text-muted-foreground">Posts are on the way.</li>}
          {list.map((p) => (
            <li key={p.slug}>
              <Link href={postHref(p)} {...(p.url ? { target: "_blank", rel: "noopener noreferrer" } : {})} data-layer={p.title} className="group grid gap-1 py-6 sm:grid-cols-[1fr_auto] sm:gap-8">
                <span>
                  <span className="text-[17px] font-medium group-hover:underline">
                    {p.title}
                    {p.url && <ArrowUpRight className="ml-1 inline size-3.5 text-muted-foreground" aria-label="(on dev.to)" />}
                  </span>
                  {p.draft && <span className="ml-2 rounded-md bg-amber-100 px-1.5 py-0.5 align-middle text-xs text-amber-800">Draft</span>}
                  <span className="mt-1 block text-muted-foreground">{p.summary}</span>
                </span>
                <time dateTime={p.date} className="text-sm text-muted-foreground tabular-nums sm:pt-1">
                  {new Date(p.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                </time>
              </Link>
            </li>
          ))}
        </ul>
        <a href={profile.devto} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
          More on dev.to <ArrowUpRight className="size-4" />
        </a>
      </main>
      <StudioFooter />
    </>
  );
}
