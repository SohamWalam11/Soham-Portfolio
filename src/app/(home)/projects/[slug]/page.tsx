import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, Check, FileDown, X } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { TechIcon } from "@/components/tech-icon";
import { DEMOS } from "@/components/demos";
import { StudioFooter, WORK } from "@/components/studio/chrome";
import { ProjectCover } from "@/components/studio/project-cover";
import { projects, type Project } from "@/data/profile";
import { getCrateStats, getHfModel, getPypiStats } from "@/lib/live";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.title} — Soham Walam`, description: p.tagline } : {};
}

const narrow = "mx-auto max-w-[36rem] px-5";
const wide = "mx-auto max-w-5xl px-5";

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const notes = [...(p.description.length > 1 ? [{ heading: "Overview", body: p.description.slice(1) }] : []), ...(p.sections ?? [])];
  const next = WORK[(WORK.findIndex((x) => x.slug === p.slug) + 1) % WORK.length];

  return (
    <>
      <Link
        href="/works"
        aria-label="Close and go back to all works"
        className="fixed top-5 left-5 z-50 grid size-9 place-items-center rounded-[10px] bg-neutral-900 text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/10 transition-transform hover:scale-105 active:scale-95 print:hidden"
      >
        <X className="size-4" />
      </Link>

      <main id="main" className="pt-28">
        {/* ---------- Title ---------- */}
        <header className={narrow}>
          <div className="studio-in flex items-center gap-3">
            <span data-layer="Icon" className="size-11 overflow-hidden rounded-xl shadow-sm">
              <ProjectCover project={p} size="sm" />
            </span>
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="text-sm text-muted-foreground">
                {p.kind} · {p.year}
              </p>
            </div>
          </div>
          <h1 data-layer="Headline" className="studio-in mt-8 text-[clamp(28px,4.2vw,40px)] leading-[1.12] font-medium tracking-[-0.03em]" style={{ "--d": 1 } as React.CSSProperties}>
            {p.tagline}
          </h1>
          <p data-layer="Lede" className="studio-in mt-5 text-[17px] leading-relaxed text-muted-foreground" style={{ "--d": 2 } as React.CSSProperties}>
            {p.description[0]}
          </p>
          <div className="studio-in mt-7 flex flex-wrap gap-2" style={{ "--d": 3 } as React.CSSProperties}>
            {p.links?.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-muted px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background">
                <LinkMark label={l.label} />
                {l.label} <ArrowUpRight className="size-3.5" />
              </a>
            ))}
            <Link href={`/projects/${p.slug}/brief`} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-edge transition-colors hover:bg-muted">
              <FileDown className="size-3.5" /> One-pager
            </Link>
          </div>
          <ul data-layer="Stack" className="studio-in mt-5 flex flex-wrap gap-1.5" style={{ "--d": 3 } as React.CSSProperties}>
            {p.stack.map((s) => (
              <li key={s} className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                <TechIcon name={s} className="size-3" />
                {s}
              </li>
            ))}
          </ul>
        </header>

        {/* ---------- Cover ---------- */}
        <div className={`${wide} studio-in mt-12`} style={{ "--d": 4 } as React.CSSProperties}>
          <div data-layer="Cover" className="aspect-[16/8] overflow-hidden rounded-[28px]">
            <ProjectCover project={p} />
          </div>
        </div>

        {/* ---------- Numbers ---------- */}
        {(p.highlights?.length || p.packages) && (
          <section aria-label="In numbers" className={`${wide} mt-12`}>
            {p.highlights && (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))]">
                {p.highlights.map((h) => (
                  <li key={h.label} data-layer={h.label} className="rounded-2xl bg-muted p-5">
                    <p className="text-[34px] leading-none font-semibold tracking-[-0.04em] tabular-nums">{h.value}</p>
                    <p className="mt-2 text-sm leading-snug text-muted-foreground">{h.label}</p>
                  </li>
                ))}
              </ul>
            )}
            {p.packages && (
              <Suspense fallback={<p className="mt-3 text-sm text-muted-foreground">Loading live download numbers…</p>}>
                <LiveNumbers packages={p.packages} />
              </Suspense>
            )}
            {p.highlights?.some((h) => h.how) && (
              <details className="mt-3 text-sm text-muted-foreground">
                <summary className="cursor-pointer font-medium text-foreground">How these were measured</summary>
                <ul className="mt-3 space-y-2">
                  {p.highlights
                    .filter((h) => h.how)
                    .map((h) => (
                      <li key={h.label}>
                        <span className="font-medium text-foreground">{h.value}</span> {h.how}
                        {h.source && (
                          <a href={h.source.href} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5 font-medium text-foreground underline-offset-4 hover:underline">
                            {h.source.label} <ArrowUpRight className="size-3" />
                          </a>
                        )}
                      </li>
                    ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {/* ---------- What shipped ---------- */}
        {p.flow && (
          <>
            <Section eyebrow="What shipped" title={p.flow.title} />
            <div className={`${wide} mt-6`}>
              <ol data-layer="Diagram" className="grid gap-x-3 gap-y-5 rounded-[28px] bg-muted p-3 sm:p-5 md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
                {p.flow.steps.map((s, i) => {
                  const last = i === p.flow!.steps.length - 1;
                  return (
                    <li key={s.label} className="flex flex-col">
                      {/* Rail: numbered stop joined to the next one */}
                      <div aria-hidden="true" className="mb-3 flex items-center gap-2 px-1">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground font-mono text-[11px] text-background">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {!last && (
                          <>
                            <span className="hidden h-px flex-1 bg-foreground/20 md:block" />
                            <ArrowRight className="-ml-2 hidden size-3.5 shrink-0 text-foreground/40 md:block" />
                          </>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col rounded-2xl bg-background p-4 shadow-sm ring-1 ring-black/5 dark:ring-white/10">
                        <p className="font-medium leading-tight">{s.label}</p>
                        {s.detail && <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{s.detail}</p>}
                        {s.parts && (
                          <ul className="mt-3 space-y-1.5 border-t pt-3">
                            {s.parts.map((part) => (
                              <li key={part} className="flex gap-2 text-[13px] leading-snug">
                                <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                {part}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </>
        )}

        {/* ---------- Benchmarks ---------- */}
        {p.evals && (
          <Section eyebrow="Benchmarks" title="Measured, not claimed">
            <div className="space-y-12">
              {p.evals.map((e) => (
                <article key={e.title} data-layer={e.title}>
                  <h3 className="font-medium">{e.title}</h3>
                  <p className="mt-1 text-sm leading-snug text-muted-foreground">{e.setup}</p>
                  <Metrics card={e} />
                  {e.failures && (
                    <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                      {e.failures.map((f) => (
                        <li key={f}>
                          <span className="font-medium text-foreground">Not there yet. </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  {e.href && (
                    <Link href={e.href} className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
                      Read the write-up <ArrowUpRight className="size-3.5" />
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </Section>
        )}

        {/* ---------- Demos ---------- */}
        {p.demos && p.demos.length > 0 && (
          <>
            <Section id="try" eyebrow="Try it" title="Play with it, right here" />
            {p.demos.map((id) => (
              <figure key={id} className={`${wide} mt-8`}>
                <div data-layer={DEMOS[id].title} className="no-type rounded-[28px] bg-muted p-3 sm:p-6">
                  <div className="overflow-hidden rounded-2xl bg-background p-4 shadow-sm sm:p-6">{DEMOS[id].render()}</div>
                </div>
                <figcaption className="mx-auto mt-3 max-w-[36rem] text-center text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{DEMOS[id].title}.</span> {DEMOS[id].intro}
                </figcaption>
              </figure>
            ))}
          </>
        )}

        {/* ---------- Install ---------- */}
        {(p.install || p.usage) && (
          <Section eyebrow="Get it" title="Install and run">
            <div data-layer="Terminal" className="overflow-hidden rounded-2xl bg-neutral-950 text-neutral-100">
              {p.install && (
                <ul className="divide-y divide-white/10">
                  {p.install.map((i) => (
                    <li key={i.label} className="flex items-center gap-3 px-4 py-3">
                      <span className="w-24 shrink-0 font-mono text-xs text-white/45">{i.label}</span>
                      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap">{i.command}</code>
                      <CopyButton value={i.command} label={`Copy ${i.label} command`} className="text-white/60 hover:bg-white/10 hover:text-white" />
                    </li>
                  ))}
                </ul>
              )}
              {p.usage && (
                <div className="border-t border-white/10 p-4 font-mono text-[13px] leading-7">
                  {p.usage.map((u) => (
                    <p key={u.command}>
                      <span className="text-emerald-400">$ </span>
                      {u.command}
                      <span className="text-white/40">{"  # " + u.comment}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </Section>
        )}

        {/* ---------- What broke ---------- */}
        {p.incidents && (
          <>
            <Section eyebrow="What broke" title="Problems from production, and the fix" />
            <div className={`${wide} mt-6`}>
            <ul className="grid gap-3 rounded-[28px] bg-muted p-3 sm:grid-cols-2 sm:p-5">
              {p.incidents.map((n, i) => (
                <li
                  key={n.title}
                  data-layer={n.title}
                  className="flex flex-col overflow-hidden rounded-2xl bg-background text-sm leading-snug shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                >
                  <div className="flex items-baseline gap-2 px-4 pt-4">
                    <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-medium">{n.title}</h3>
                  </div>
                  <div className="flex flex-1 gap-2.5 px-4 pt-3 pb-4">
                    <X aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-red-500" />
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Problem. </span>
                      {n.problem}
                    </p>
                  </div>
                  <div className="flex gap-2.5 border-t border-emerald-600/15 bg-emerald-50 px-4 py-3 dark:bg-emerald-950/30">
                    <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <p>
                      <span className="font-medium">Fix. </span>
                      {n.fix}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            </div>
          </>
        )}

        {/* ---------- Notes ---------- */}
        {notes.length > 0 && (
          <section aria-label="Notes" className={`${wide} mt-24`}>
            <div className="mx-auto max-w-[36rem]">
              <p className="text-sm text-muted-foreground">Notes</p>
              <h2 className="mt-1 text-[24px] leading-snug font-medium tracking-[-0.02em]">The details, by topic</h2>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((n, i) => (
                <li key={n.heading} data-layer={n.heading} className="rounded-2xl p-5 ring-1 ring-edge">
                  <p className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 font-medium">{n.heading}</h3>
                  {n.body.map((b) => (
                    <p key={b} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {b}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ---------- Next ---------- */}
        <nav aria-label="Next case study" className={`${narrow} mt-24`}>
          <p className="text-sm text-muted-foreground">Next case study</p>
          <Link href={`/projects/${next.slug}`} data-layer={`Next · ${next.title}`} className="work-card group mt-3 block">
            <div className="aspect-[16/9] overflow-hidden rounded-[16px]">
              <div className="size-full transition-transform duration-700 group-hover:scale-[1.035]">
                <ProjectCover project={next} />
              </div>
            </div>
            <div className="flex items-start justify-between gap-4 px-2 pt-3 pb-1.5">
              <div>
                <p className="font-medium">{next.title}</p>
                <p className="text-sm text-muted-foreground">{next.tagline}</p>
              </div>
              <p className="shrink-0 text-sm text-muted-foreground">{next.year}</p>
            </div>
          </Link>
        </nav>
      </main>
      <StudioFooter />
    </>
  );
}

/** One-word eyebrow over a sentence headline, then the body, in the reading column. */
function Section({ id, eyebrow, title, children }: { id?: string; eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section id={id} aria-label={title} className={`${narrow} mt-24 scroll-mt-10`}>
      <p className="text-sm text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-1 text-[24px] leading-snug font-medium tracking-[-0.02em]">{title}</h2>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}

/** Live download numbers from crates.io, PyPI and Hugging Face. */
async function LiveNumbers({ packages }: { packages: NonNullable<Project["packages"]> }) {
  const [crate, pypi, hf] = await Promise.all([
    packages.crate ? getCrateStats(packages.crate) : null,
    packages.pypi ? getPypiStats(packages.pypi) : null,
    packages.hfModel ? getHfModel(packages.hfModel) : null,
  ]);
  const items = [
    crate && { value: crate.downloads.toLocaleString("en-US"), label: `crates.io downloads · v${crate.version}` },
    pypi?.total != null && { value: pypi.total.toLocaleString("en-US"), label: "PyPI downloads" },
    hf && hf.downloads > 0 && { value: hf.downloads.toLocaleString("en-US"), label: "Hugging Face downloads" },
  ].filter(Boolean) as { value: string; label: string }[];
  if (!items.length) return null;
  return (
    <div className="mt-3 rounded-2xl bg-muted p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="size-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" /> Live from the registries
      </p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-3">
        {items.map((s) => (
          <li key={s.label}>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Num = { n: number; of?: number; unit: "%" | "s" | "frac" | "n" };

/** The number in a metric value ("97%", "16 / 16", "~18 s (36 s worst)", "0.85"), or null. */
function num(v?: string): Num | null {
  if (!v) return null;
  const f = v.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  if (f) return { n: parseFloat(f[1]), of: parseFloat(f[2]), unit: "frac" };
  const m = v.match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = parseFloat(m[0]);
  if (/%/.test(v)) return { n, of: 100, unit: "%" };
  if (/\d\s*s\b/.test(v)) return { n, unit: "s" };
  return { n, unit: "n" };
}

/**
 * An eval's metrics as bars when both sides are comparable numbers (before → after, or a
 * head-to-head when the card names its two sides), and as a plain row otherwise.
 */
function Metrics({ card }: { card: NonNullable<Project["evals"]>[number] }) {
  const [left, right] = card.vs ?? ["Before", "After"];
  return (
    <ul className="mt-4 divide-y divide-edge border-y border-edge">
      {card.metrics.map((m) => {
        const a = num(m.before);
        const b = num(m.after);
        if (a && b && a.unit === b.unit) {
          const max = a.of ?? (a.unit === "n" && a.n <= 1 && b.n <= 1 ? 1 : Math.max(a.n, b.n) || 1);
          const lower = a.unit === "s";
          return (
            <li key={m.label} className="py-3 text-[15px]">
              <p className="text-sm text-muted-foreground">
                {m.label}
                {lower && <span className="text-muted-foreground/70"> · shorter is better</span>}
              </p>
              {[
                { who: left, v: m.before!, x: a, mine: false },
                { who: right, v: m.after, x: b, mine: true },
              ].map((row) => (
                <div key={row.who} className="mt-1.5 grid grid-cols-[6.5rem_1fr_auto] items-center gap-3">
                  <span className={`truncate text-xs ${row.mine ? "font-medium" : "text-muted-foreground"}`}>{row.who}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-muted">
                    <span
                      className={`block h-full rounded-full ${row.mine ? "bg-[#3b82f6]" : "bg-muted-foreground/35"}`}
                      style={{ width: `${Math.max(1.5, Math.min(100, (row.x.n / max) * 100))}%` }}
                    />
                  </span>
                  <span className={`min-w-16 text-right tabular-nums ${row.mine ? "font-semibold" : "text-muted-foreground"}`}>{row.v}</span>
                </div>
              ))}
            </li>
          );
        }
        return (
          <li key={m.label} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[15px]">
            <span className="text-muted-foreground">{m.label}</span>
            <span className="flex items-center gap-2 tabular-nums">
              {m.before && (
                <>
                  <span className="text-muted-foreground">{m.before}</span>
                  {card.vs ? <span className="text-xs text-muted-foreground">vs</span> : <ArrowRight aria-label="to" className="size-3.5 text-muted-foreground" />}
                </>
              )}
              <span className="font-semibold">{m.after}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Registry logos that aren't in simple-icons, as image files. */
const LINK_IMAGES: Record<string, string> = {
  "crates.io": "/logos/cargo.png",
  "VS Code Marketplace": "/logos/vscode-marketplace.svg",
};

/** The logo for a project link (GitHub, PyPI, crates.io…), if there is one. */
function LinkMark({ label }: { label: string }) {
  const img = LINK_IMAGES[label];
  // eslint-disable-next-line @next/next/no-img-element
  if (img) return <img src={img} alt="" className="size-3.5 object-contain" />;
  return <TechIcon name={label} className="size-3.5" />;
}
