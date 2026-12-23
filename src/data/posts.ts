// Registry of posts under src/app/(home)/writing/<slug>/page.tsx.
// Drafts show in `npm run dev` only. Set draft: false once a post is reviewed and ready.
// Posts with a `url` live elsewhere and have no local page. dev.to posts are fetched live (getDevtoPosts in src/lib/live.ts).

export type Post = { slug: string; title: string; summary: string; date: string; draft?: boolean; url?: string };

export const posts: Post[] = [
  {
    slug: "fix-ranker-in-a-rust-binary",
    title: "Shipping a 1.3 KB learned fix ranker inside a Rust binary",
    summary: "How ROSFix picks between candidate fixes without a network call or a runtime model.",
    date: "2026-12-01",
    draft: false,
  },
  {
    slug: "proctoring-lessons",
    title: "What proctoring exams in real colleges taught me",
    summary: "Microphone noise thresholds, power cuts mid-exam and other things that don't show up in demos.",
    date: "2026-12-01",
    draft: true,
  },
  {
    slug: "regulatory-rag",
    title: "Grounding RAG over 3,581 SEBI regulatory documents",
    summary: "Vector plus graph retrieval and a citation step, so every answer points at its source.",
    date: "2026-12-01",
    draft: true,
  },
  {
    slug: "interview-scorer",
    title: "An in-house interview scorer: as good as Gemini, 73× faster",
    summary: "Fusing audio, text and camera signals to score 4,340 interview answers.",
    date: "2026-12-01",
    draft: true,
  },
];

export function visiblePosts() {
  const showDrafts = process.env.NODE_ENV !== "production";
  return posts.filter((p) => showDrafts || !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

export function postHref(p: Post) {
  return p.url ?? `/writing/${p.slug}`;
}

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}
