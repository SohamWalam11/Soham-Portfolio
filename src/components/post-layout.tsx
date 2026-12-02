import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPost, visiblePosts } from "@/data/posts";

/** Wraps an MDX post: title, date, back link. Drafts 404 in production. */
export function PostLayout({ slug, children }: { slug: string; children: React.ReactNode }) {
  const post = getPost(slug);
  if (!post || !visiblePosts().some((p) => p.slug === slug)) notFound();

  return (
    <article className="p-4 sm:p-6">
      <Link href="/writing" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Writing
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{post.title}</h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
        {post.draft && <span className="ml-2 text-amber-600">· DRAFT (hidden in production)</span>}
      </p>
      <div className="mt-6">{children}</div>
    </article>
  );
}
