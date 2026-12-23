import type { Chunk } from "./corpus.ts";

/** Cited passages as source links, one per page, at most `max`. */
export function sourceLinks(cited: Chunk[], max = 3) {
  const page = (p: Chunk) => p.title.split(":")[0];
  return [...new Map(cited.map((p) => [`${p.href}|${page(p)}`, { label: `${page(p)} · ${p.source}`, href: p.href }])).values()].slice(0, max);
}
