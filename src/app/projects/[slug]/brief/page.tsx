import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { profile, projects } from "@/data/profile";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.title} — one-pager`, description: p.tagline } : {};
}

/** Print-ready one-page summary of a project (use the browser's "Save as PDF"). */
export default async function ProjectBrief({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <article className="space-y-5 p-4 sm:p-6 print:p-0 print:text-[11px]">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Back to {p.title}
        </Link>
        <PrintButton />
      </div>

      <header className="border-b pb-4">
        <p className="font-mono text-xs text-muted-foreground">
          {p.kind} · {p.year}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{p.title}</h1>
        <p className="mt-1 text-muted-foreground">{p.tagline}</p>
        <p className="mt-2 font-mono text-xs text-muted-foreground">{p.stack.join(" · ")}</p>
      </header>

      {p.quote && <p className="border-l-2 border-accent pl-3 text-lg font-medium">{p.quote}</p>}

      {p.highlights && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {p.highlights.map((h) => (
            <li key={h.label} className="rounded-md border p-3">
              <p className="font-mono text-lg font-semibold">{h.value}</p>
              <p className="text-xs text-muted-foreground">{h.label}</p>
            </li>
          ))}
        </ul>
      )}

      <section>
        <h2 className="mb-1.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">What it is</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {p.description.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      {p.flow && (
        <section>
          <h2 className="mb-1.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{p.flow.title}</h2>
          <ol className="flex flex-wrap items-center gap-1.5 text-sm">
            {p.flow.steps.map((s, i) => (
              <li key={s.label} className="flex items-center gap-1.5">
                <span className="rounded border px-2 py-0.5">{s.label}</span>
                {i < p.flow!.steps.length - 1 && <span className="text-muted-foreground">→</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {p.sections?.map((s) => (
        <section key={s.heading}>
          <h2 className="mb-1 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{s.heading}</h2>
          {s.body.map((b) => (
            <p key={b} className="text-sm leading-relaxed">
              {b}
            </p>
          ))}
        </section>
      ))}

      <footer className="border-t pt-3 text-xs text-muted-foreground">
        {profile.name} · {profile.email} · github.com/{profile.githubUsername}
        {p.links?.length ? ` · ${p.links.map((l) => l.href.replace(/^https?:\/\//, "")).join(" · ")}` : ""}
      </footer>
    </article>
  );
}
