import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { BRANDS, BrandMark, type Brand } from "@/components/studio/brand";
import { StudioFooter, WORK } from "@/components/studio/chrome";
import { WorkGrid } from "@/components/studio/work-grid";
import { awards, openSource, profile, projects, published, type Registry } from "@/data/profile";
import { getPackageStats } from "@/lib/live";

export const metadata: Metadata = {
  title: `Works — ${profile.name}`,
  description: "Projects, published packages, hackathon builds and open-source contributions.",
};

export const revalidate = 86400;

const REGISTRY: Record<Registry, { label: string; brand: Brand }> = {
  crates: { label: "crates.io", brand: BRANDS.crates },
  pypi: { label: "PyPI", brand: BRANDS.pypi },
  npm: { label: "npm", brand: BRANDS.npm },
  vscode: { label: "VS Code Marketplace", brand: { name: "VS Code Marketplace", image: "/logos/vscode-marketplace.svg" } },
  openvsx: { label: "Open VSX", brand: BRANDS.openvsx },
  "hf-model": { label: "Hugging Face model", brand: BRANDS.huggingface },
  "hf-dataset": { label: "Hugging Face dataset", brand: BRANDS.huggingface },
};

// Hackathon and team builds that aren't full case studies: awards that come with a story.
const builds = awards.filter((a) => a.story && a.category !== "ideathon");

export default function Works() {
  return (
    <>
      <main id="main" className="pt-28">
        <header className="studio-in mx-auto max-w-5xl px-5">
          <h1 data-layer="Title" className="text-[40px] leading-none font-medium tracking-[-0.035em]">
            Works
          </h1>
          <p className="mt-3 max-w-xl text-[19px] text-muted-foreground">
            {projects.length} projects, {published.length} published packages, and the hackathon builds in between.
          </p>
        </header>

        <section aria-label="Projects" className="studio-in mx-auto mt-12 max-w-5xl px-5" style={{ "--d": 1 } as React.CSSProperties}>
          <WorkGrid projects={WORK} />
        </section>

        <Block id="published" title="Published" note="Live from the registries, refreshed daily.">
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading live download numbers…</p>}>
            <Published />
          </Suspense>
        </Block>

        <Block id="builds" title="Hackathon builds" note="Built at hackathons and AI-agent competitions.">
          <ul className="grid gap-4 sm:grid-cols-2">
            {builds.map((b) => (
              <li key={b.title} data-layer={b.title} className="flex flex-col rounded-2xl p-5 ring-1 ring-edge">
                <p className="text-sm text-muted-foreground">{b.org}</p>
                <p className="mt-1 font-medium">{b.title}</p>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted-foreground">{b.story}</p>
                {b.proof && (
                  <a href={b.proof} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
                    {b.proof.includes("github.com") ? "Code on GitHub" : "Proof"} <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Block>

        <Block id="open-source" title="Open source" note="Contributions to other people's libraries.">
          <ul className="divide-y divide-edge border-y border-edge">
            {openSource.map((o) => (
              <li key={o.title} data-layer={o.title}>
                <a href={o.href} target="_blank" rel="noopener noreferrer" className="group grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-6">
                  <span>
                    <span className="font-medium group-hover:underline">{o.title}</span>
                    <span className="mt-1 block text-[15px] text-muted-foreground">{o.description}</span>
                  </span>
                  <span className="text-sm text-muted-foreground sm:text-right">
                    {o.note}
                    <br className="hidden sm:block" /> {o.year}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      </main>
      <StudioFooter />
    </>
  );
}

function Block({ id, title, note, children }: { id: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto mt-24 max-w-5xl scroll-mt-8 px-5">
      <h2 id={`${id}-title`} className="text-[22px] font-medium tracking-[-0.015em]">
        {title}
      </h2>
      <p className="mt-1 text-muted-foreground">{note}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Every published package, grouped by project, with live version and download numbers. */
async function Published() {
  const stats = await Promise.all(published.map((p) => getPackageStats(p.registry, p.id)));
  const rows = published.map((p, i) => ({ ...p, stats: stats[i] }));
  const total = rows.reduce((n, r) => n + (r.stats?.period === "all time" && r.stats.downloads ? r.stats.downloads : 0), 0);
  const groups = [...new Set(rows.map((r) => r.project))];

  return (
    <>
      {total > 0 && (
        <p data-layer="Total downloads" className="mb-8">
          <span className="text-[clamp(34px,4.4vw,48px)] font-semibold tracking-[-0.04em] tabular-nums">{total.toLocaleString("en-US")}</span>{" "}
          <span className="text-muted-foreground">all-time downloads, summed across the registries that report one</span>
        </p>
      )}
      <div className="space-y-10">
        {groups.map((g) => {
          const project = projects.find((p) => p.slug === g);
          return (
            <div key={g}>
              <Link href={`/projects/${g}`} className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                {project?.title ?? g} →
              </Link>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rows
                  .filter((r) => r.project === g)
                  .map((r) => {
                    const reg = REGISTRY[r.registry];
                    return (
                      <li key={r.registry + r.id}>
                        <a href={r.href} target="_blank" rel="noopener noreferrer" data-layer={`${reg.label} · ${r.id}`} className="work-card group flex h-full flex-col p-4!">
                          <span className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="brand-tile grid size-7 place-items-center rounded-lg">
                              <BrandMark brand={reg.brand} className="size-4 text-neutral-900 dark:text-white" />
                            </span>
                            {reg.label}
                            {r.stats?.version && <span className="ml-auto font-mono text-xs">v{r.stats.version}</span>}
                          </span>
                          <span className="mt-3 font-mono text-[15px] font-medium break-all">{r.id}</span>
                          <span className="mt-1 flex-1 text-sm text-muted-foreground">{r.about.replace(/`/g, "")}</span>
                          <span className="mt-4 text-sm">
                            {r.stats?.downloads != null ? (
                              <>
                                <b className="text-lg font-semibold tabular-nums">{r.stats.downloads.toLocaleString("en-US")}</b>{" "}
                                <span className="text-muted-foreground">downloads, {r.stats.period}</span>
                              </>
                            ) : (
                              <span className="text-muted-foreground">{r.stats?.secondary ?? "Stats unavailable right now"}</span>
                            )}
                          </span>
                        </a>
                      </li>
                    );
                  })}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
