import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { Section } from "@/components/ui";
import { projects, published, type Registry } from "@/data/profile";
import { getPackageStats } from "@/lib/live";

/** Registry name and colour logo (public/logos). */
export const REGISTRY: Record<Registry, { label: string; logo: string }> = {
  crates: { label: "crates.io", logo: "/logos/cargo.png" },
  pypi: { label: "PyPI", logo: "/logos/pypi.svg" },
  npm: { label: "npm", logo: "/logos/npm.svg" },
  vscode: { label: "VS Code Marketplace", logo: "/logos/vscode-marketplace.svg" },
  openvsx: { label: "Open VSX", logo: "/logos/openvsx.svg" },
  "hf-model": { label: "Hugging Face model", logo: "/logos/huggingface.svg" },
  "hf-dataset": { label: "Hugging Face dataset", logo: "/logos/huggingface.svg" },
};

/**
 * Everything published, grouped by project, with live numbers from each registry (refreshed daily).
 * Each card says what its number counts, because registries count differently (all time, last year,
 * last 30 days). The total adds up only all-time counts.
 */
export async function PublishedSection({ only }: { only?: string } = {}) {
  const items = published.filter((p) => !only || p.project === only);
  const stats = await Promise.all(items.map((p) => getPackageStats(p.registry, p.id)));
  const rows = items.map((p, i) => ({ ...p, stats: stats[i] }));
  const allTime = rows.reduce((sum, r) => sum + (r.stats?.period === "all time" ? (r.stats.downloads ?? 0) : 0), 0);
  const registries = new Set(items.map((p) => REGISTRY[p.registry].label.replace(/ (model|dataset)$/, ""))).size;
  const groups = [...new Set(items.map((p) => p.project))];

  return (
    <Section id="published" title="Published">
      {!only && (
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 border-b px-4 py-3 text-sm text-muted-foreground">
          <span className="font-display text-2xl font-bold text-foreground tabular-nums">
            <CountUp value={allTime.toLocaleString("en-US")} />
          </span>
          all-time downloads · {items.length} packages on {registries} registries
          <span className="relative ml-1 flex size-1.5 self-center" title="Live data">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
        </p>
      )}
      {groups.map((slug) => {
        const project = projects.find((p) => p.slug === slug);
        return (
          <div key={slug}>
            {!only && project && (
              <Link href={`/projects/${slug}`} className="block border-b bg-muted/30 px-4 py-1.5 font-mono text-xs text-muted-foreground hover:text-foreground">
                {project.title} →
              </Link>
            )}
            {/* Cards draw their own right and bottom borders; the wrapper clips the outer ones, so partial rows leave no grey gap. */}
            <div className="overflow-hidden border-b">
            <div className="-mr-px -mb-px grid sm:grid-cols-2 lg:grid-cols-3">
              {rows
                .filter((r) => r.project === slug)
                .map((r) => (
                  <a
                    key={`${r.registry}:${r.id}`}
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-spotlight
                    className="group flex flex-col gap-2 border-r border-b bg-background p-4 transition-colors hover:bg-muted/40"
                  >
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logos */}
                      <img src={REGISTRY[r.registry].logo} alt="" width={16} height={16} className="size-4 object-contain" />
                      {REGISTRY[r.registry].label}
                      {r.stats?.version && <span className="ml-auto rounded border px-1.5 font-mono text-[10px]">v{r.stats.version}</span>}
                    </span>
                    <span className="font-mono text-sm font-medium break-all">{r.id}</span>
                    <span className="text-xs text-muted-foreground">{r.about.replace(/`/g, "")}</span>
                    <span className="mt-auto flex items-baseline gap-1.5 pt-1">
                      {r.stats?.downloads != null ? (
                        <>
                          <span className="text-lg font-semibold tabular-nums">
                            <CountUp value={r.stats.downloads.toLocaleString("en-US")} />
                          </span>
                          <span className="text-xs text-muted-foreground">
                            downloads, {r.stats.period}
                            {r.stats.secondary ? ` · ${r.stats.secondary}` : ""}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">Stats unavailable right now</span>
                      )}
                    </span>
                  </a>
                ))}
            </div>
            </div>
          </div>
        );
      })}
    </Section>
  );
}
