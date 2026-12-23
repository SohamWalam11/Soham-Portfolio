import Link from "next/link";
import { TypedText } from "@/components/typed-text";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowUpRight, Download, Heart, FileDown } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { DEMOS } from "@/components/demos";
import { FlowExplorer } from "@/components/flow-explorer";
import { JumpBar } from "@/components/jump-bar";
import { LinkChips } from "@/components/link-chips";
import { EvalCards, Incidents, Receipt } from "@/components/proof";
import { Suspense } from "react";
import { Bullets, Section, Separator, Skeleton, Tag, Unavailable } from "@/components/ui";
import { published, type DemoId, type Project } from "@/data/profile";
import { PublishedSection } from "@/components/published";
import { getCrateStats, getHfModel, getPypiStats } from "@/lib/live";

async function LiveStats({ packages }: { packages: NonNullable<Project["packages"]> }) {
  const [crate, pypi, hf] = await Promise.all([
    packages.crate ? getCrateStats(packages.crate) : null,
    packages.pypi ? getPypiStats(packages.pypi) : null,
    packages.hfModel ? getHfModel(packages.hfModel) : null,
  ]);
  const stats = [
    crate && { value: crate.downloads.toLocaleString("en-US"), label: `crates.io downloads · v${crate.version}` },
    pypi?.total != null && { value: pypi.total.toLocaleString("en-US"), label: "PyPI downloads, total" },
    pypi && pypi.lastMonth !== pypi.total && { value: pypi.lastMonth.toLocaleString("en-US"), label: "PyPI downloads, last 30 days" },
  ].filter(Boolean) as { value: string; label: string }[];

  if (!stats.length && !hf) {
    return (
      <div className="border-b">
        <Unavailable what="Live download stats" href={packages.crate ? `https://crates.io/crates/${packages.crate}` : undefined} linkLabel="See crates.io" />
      </div>
    );
  }

  return (
    <>
      {stats.length > 0 && (
        <div className="grid grid-cols-2 border-b">
          {stats.map((s, i) => (
            <div key={s.label} className={`p-4 ${i === 0 ? "border-r" : ""}`}>
              <p className="flex items-center gap-1.5 font-mono text-2xl font-semibold tracking-tight">
                <Download className="size-4 text-muted-foreground" />
                {s.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      )}
      {hf && packages.hfModel && (
        <a
          href={`https://huggingface.co/${packages.hfModel}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 border-b p-4 transition-colors hover:bg-muted/50"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/huggingface.svg" alt="" className="size-8 shrink-0 object-contain" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-sm font-medium">{packages.hfModel}</p>
            {packages.hfNote && <p className="text-xs text-muted-foreground">{packages.hfNote}</p>}
            <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
              {hf.task && <span>{hf.task}</span>}
              {hf.downloads > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Download className="size-3" />
                  {hf.downloads}
                </span>
              )}
              {hf.likes > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Heart className="size-3" />
                  {hf.likes}
                </span>
              )}
            </p>
          </div>
          <ArrowUpRight className="size-4 text-muted-foreground" />
        </a>
      )}
    </>
  );
}

const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Sections of a project page, in order, for the jump bar. */
function jumpItems(p: Project) {
  return [
    { id: "overview", label: "Overview" },
    ...(p.flow ? [{ id: "how-it-works", label: p.flow.title }] : []),
    ...(p.demos ?? []).map((id) => ({ id, label: DEMOS[id].title })),
    ...(p.evals ? [{ id: "evals", label: "Evals" }] : []),
    ...(p.incidents ? [{ id: "what-broke", label: "What broke" }] : []),
    ...(p.install ? [{ id: "install", label: "Install" }] : []),
    ...(published.some((x) => x.project === p.slug) ? [{ id: "published", label: "Published" }] : []),
    ...(p.usage ? [{ id: "usage", label: "Usage" }] : []),
    ...(p.sections ?? []).map((s) => ({ id: slugOf(s.heading), label: s.heading })),
  ];
}

export function ProjectDetail({ project: p }: { project: Project }) {
  return (
    <article>
      <div className="border-b p-4">
        <Link href="/projects" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Projects
        </Link>
        <p className="mt-4 font-mono text-xs text-muted-foreground">
          {p.kind} · {p.year}
        </p>
        <ViewTransition name={`project-title-${p.slug}`}>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight"><TypedText text={p.title} always speed={45} /></h1>
        </ViewTransition>
        <p className="mt-2 text-[15px] text-muted-foreground">{p.tagline}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
        </div>
        {p.links && <LinkChips links={p.links} className="mt-4" />}
        <Link href={`/projects/${p.slug}/brief`} className="mt-4 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs hover:bg-muted">
          <FileDown className="size-3.5" /> One-pager (print / PDF)
        </Link>
      </div>

      {p.highlights && (
        <div className="grid grid-cols-2 border-b sm:grid-cols-4">
          {p.highlights.map((h, i) => (
            <div key={h.label} className={`border-b p-4 sm:border-b-0 ${i % 2 === 0 ? "border-r" : ""} ${i < p.highlights!.length - 1 ? "sm:border-r" : ""}`}>
              <Receipt h={h} id={`receipt-${p.slug}-${i}`} />
              <p className="mt-1 text-xs text-muted-foreground">{h.label}</p>
            </div>
          ))}
        </div>
      )}

      {p.packages && (
        <Suspense fallback={<div className="grid grid-cols-2 gap-px border-b bg-edge"><div className="bg-background p-4"><Skeleton className="h-12" /></div><div className="bg-background p-4"><Skeleton className="h-12" /></div></div>}>
          <LiveStats packages={p.packages} />
        </Suspense>
      )}

      <JumpBar items={jumpItems(p)} />

      <Separator />
      <Section id="overview" title="Overview">
        <div className="px-4 pb-4">
          <Bullets items={p.description} />
        </div>
      </Section>

      {p.quote && (
        <figure className="border-t px-6 py-8 sm:px-10">
          <blockquote className="border-l-2 border-accent pl-4 text-xl leading-snug font-medium tracking-tight sm:text-2xl">{p.quote}</blockquote>
        </figure>
      )}

      {p.flow && (
        <>
          <Separator />
          <Section id="how-it-works" title={p.flow.title}>
            <FlowExplorer steps={p.flow.steps} />
          </Section>
        </>
      )}

      {p.demos?.map((id) => (
        <div key={id}>
          <Separator />
          <Section id={id} title={DEMOS[id].title}>
            <div className="no-type space-y-3 p-4">
              <p className="text-sm text-muted-foreground">{DEMOS[id].intro}</p>
              {DEMOS[id].render()}
            </div>
          </Section>
        </div>
      ))}

      {p.evals && (
        <>
          <Separator />
          <Section id="evals" title="Evals">
            <EvalCards evals={p.evals} />
          </Section>
        </>
      )}

      {p.incidents && (
        <>
          <Separator />
          <Section id="what-broke" title="What broke">
            <Incidents incidents={p.incidents} />
          </Section>
        </>
      )}

      {p.install && (
        <>
          <Separator />
          <Section id="install" title="Install">
            <ul className="divide-y">
              {p.install.map((i) => (
                <li key={i.label} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-28 shrink-0 font-mono text-xs text-muted-foreground">{i.label}</span>
                  <code className="min-w-0 flex-1 overflow-x-auto font-mono text-sm whitespace-nowrap">{i.command}</code>
                  <CopyButton value={i.command} label={`Copy ${i.label} command`} />
                </li>
              ))}
            </ul>
          </Section>
        </>
      )}

      {published.some((x) => x.project === p.slug) && (
        <>
          <Separator />
          <Suspense fallback={<Skeleton className="m-4 h-24" />}>
            <PublishedSection only={p.slug} />
          </Suspense>
        </>
      )}

      {p.usage && (
        <>
          <Separator />
          <Section id="usage" title="Usage">
            <div className="p-4">
              <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                <div className="flex items-center gap-1.5 border-b border-zinc-800 px-3 py-2">
                  <span className="size-2.5 rounded-full bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-700" />
                  <span className="ml-2 font-mono text-[11px] text-zinc-500">~/ros2_ws</span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
                  {p.usage.map((u) => (
                    <span key={u.command} className="block">
                      <span className="text-emerald-400">$ </span>
                      {u.command}
                      <span className="text-zinc-500">{"  # " + u.comment}</span>
                    </span>
                  ))}
                </pre>
              </div>
            </div>
          </Section>
        </>
      )}

      {p.sections?.map((s) => (
        <div key={s.heading}>
          <Separator />
          <Section id={s.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-")} title={s.heading}>
            <div className="space-y-3 p-4 text-[15px] leading-relaxed text-muted-foreground">
              {s.body.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </div>
          </Section>
        </div>
      ))}
    </article>
  );
}
