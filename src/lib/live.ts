// Live stats fetched at build time and refreshed once a day (ISR).
// Every fetcher returns null on failure so the page still renders.

import type { Post } from "@/data/posts";

const DAY = 86400;
const HEADERS = { "User-Agent": "soham-portfolio (https://github.com/SohamWalam11)" };

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: DAY } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getCrateStats(name: string) {
  const data = await getJson<{
    crate: { downloads: number; recent_downloads: number; max_version: string; updated_at: string };
    versions?: { num: string; created_at: string }[];
  }>(`https://crates.io/api/v1/crates/${name}`);
  if (!data) return null;
  const latest = data.versions?.find((v) => v.num === data.crate.max_version);
  return {
    downloads: data.crate.downloads,
    recent: data.crate.recent_downloads,
    version: data.crate.max_version,
    /** When the latest version was published. */
    updated: latest?.created_at ?? data.crate.updated_at,
  };
}

export async function getPypiStats(name: string) {
  const data = await getJson<{ data: { last_month: number } }>(`https://pypistats.org/api/packages/${name}/recent`);
  return data && { lastMonth: data.data.last_month };
}

export async function getHfModel(id: string) {
  const data = await getJson<{ downloads?: number; likes?: number; pipeline_tag?: string; lastModified?: string }>(
    `https://huggingface.co/api/models/${id}`,
  );
  return data && { downloads: data.downloads ?? 0, likes: data.likes ?? 0, task: data.pipeline_tag, updated: data.lastModified };
}

/** Published dev.to articles, newest first, shaped like local posts. Empty on failure. */
export async function getDevtoPosts(user: string): Promise<Post[]> {
  const data = await getJson<{ slug: string; title: string; description: string; published_at: string; url: string }[]>(
    `https://dev.to/api/articles?username=${user}&per_page=100`,
  );
  return (data ?? []).map((a) => ({
    slug: `devto-${a.slug}`,
    title: a.title,
    summary: a.description,
    date: a.published_at.slice(0, 10),
    url: a.url,
  }));
}

export type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
};

// One request serves both the showcase and the "last push" line (fetch dedupes identical URLs).
const reposUrl = (user: string) => `https://api.github.com/users/${user}/repos?per_page=100`;

export async function getRepos(user: string, names: string[]): Promise<Repo[]> {
  const data = await getJson<Repo[]>(reposUrl(user));
  if (!data) return [];
  const byName = new Map(data.map((r) => [r.name, r]));
  return names.map((n) => byName.get(n)).filter((r): r is Repo => Boolean(r));
}

/** The most recently pushed public repo. */
export async function getLastPush(user: string): Promise<Repo | null> {
  const data = await getJson<Repo[]>(reposUrl(user));
  if (!data?.length) return null;
  return data.reduce((a, b) => (a.pushed_at > b.pushed_at ? a : b));
}

/** "3 days ago"-style text, relative to the build or revalidation time. */
export function timeAgo(iso: string, now = Date.now()) {
  const days = Math.floor((now - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "a month ago" : `${months} months ago`;
}

/** GitHub contributions in the last year (same source as the contribution graph). */
export async function getContributionTotal(user: string): Promise<number | null> {
  const data = await getJson<{ total: Record<string, number> }>(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
  return data?.total?.lastYear ?? null;
}
