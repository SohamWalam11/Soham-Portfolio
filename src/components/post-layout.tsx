import Link from "next/link";
import { notFound } from "next/navigation";
import { X } from "lucide-react";
import { StudioFooter } from "@/components/studio/chrome";
import { getPost, visiblePosts } from "@/data/posts";

/** Wraps an MDX post in the studio reading column: close button, title, date. Drafts 404 in production. */
export function PostLayout({ slug, children }: { slug: string; children: React.ReactNode }) {
  const post = getPost(slug);
  if (!post || !visiblePosts().some((p) => p.slug === slug)) notFound();

  return (
    <>
      <Link
        href="/writing"
        aria-label="Close and go back to writing"
        className="fixed top-5 left-5 z-50 grid size-9 place-items-center rounded-[10px] bg-neutral-900 text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-transform hover:scale-105 active:scale-95 print:hidden"
      >
        <X className="size-4" />
      </Link>
      <main id="main" className="mx-auto max-w-[36rem] px-5 pt-28">
        <article>
          <header className="studio-in">
            <p className="text-sm text-muted-foreground">
              Writing ·{" "}
              <time dateTime={post.date}>{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
              {post.draft && <span className="ml-2 rounded-md bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">Draft, hidden in production</span>}
            </p>
            <h1 data-layer="Headline" className="mt-3 text-[clamp(28px,4.2vw,38px)] leading-[1.12] font-medium tracking-[-0.03em]">
              {post.title}
            </h1>
            <p className="mt-4 text-[19px] leading-snug text-muted-foreground">{post.summary}</p>
          </header>
          <div className="studio-in post-body mt-10 text-[17px]" style={{ "--d": 1 } as React.CSSProperties}>
            {children}
          </div>
        </article>
      </main>
      <StudioFooter />
    </>
  );
}
