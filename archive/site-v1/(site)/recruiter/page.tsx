import type { Metadata } from "next";
import { TypedText } from "@/components/typed-text";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Demo } from "@/components/demos";
import { FitCheck } from "@/components/fit-check";
import { PrintButton } from "@/components/print-button";
import { awards, educationList, experience, getRoleLens, profile, projects, roleLenses, techStack } from "@/data/profile";
import { siteUrl } from "@/lib/site";

type Props = { searchParams: Promise<{ role?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lens = getRoleLens((await searchParams).role);
  return {
    title: lens ? `Recruiter view · ${lens.label}` : "Recruiter view",
    description: lens ? `${profile.name}: ${lens.headline}` : `One-page summary of ${profile.name}`,
  };
}

/**
 * One-screen, print-friendly summary for hiring: role, highlights, experience, skills, contact.
 * `?role=ai|rust|fullstack` tailors it to one kind of role (see roleLenses in data/profile.ts).
 */
export default async function RecruiterPage({ searchParams }: Props) {
  const lens = getRoleLens((await searchParams).role);
  const rank = (slug: string) => {
    const i = lens?.projects.indexOf(slug) ?? -1;
    return i < 0 ? Infinity : i;
  };
  const top = projects
    .filter((p) => p.highlights?.length || p.featured)
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .slice(0, 3);
  const stackRank = (group: string) => {
    const i = lens?.stack.indexOf(group) ?? -1;
    return i < 0 ? Infinity : i;
  };
  const stack = [...techStack].sort((a, b) => stackRank(a.group) - stackRank(b.group));
  const wins = awards.filter((a) => a.category === "win");
  const roleHref = (id?: string) => (id ? `/recruiter?role=${id}` : "/recruiter");

  return (
    <article className="space-y-6 p-4 sm:p-6 print:space-y-3 print:p-0 print:text-[11px]">
      <nav aria-label="Tailor to a role" className="flex flex-wrap items-center gap-1.5 print:hidden">
        <span className="mr-1 text-xs text-muted-foreground">Hiring for</span>
        {[{ id: undefined, label: "Any role" }, ...roleLenses].map((r) => {
          const active = lens?.id === r.id;
          return (
            <Link
              key={r.label}
              href={roleHref(r.id)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${active ? "border-foreground bg-foreground text-background" : "hover:bg-muted"}`}
            >
              {r.label}
            </Link>
          );
        })}
        <CopyButton value={`${siteUrl}${roleHref(lens?.id)}`} label="Copy link to this view" className="ml-auto" />
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight"><TypedText text={profile.name} always /></h1>
          <p className="text-sm text-muted-foreground">
            {lens?.headline ?? profile.roles[0]} · {profile.currentRole.title} @ {profile.currentRole.company} · {profile.location}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            <a href={`mailto:${profile.email}`} className="underline underline-offset-2">{profile.email}</a> · github.com/{profile.githubUsername} · {new URL(profile.linkedin).host}
            {new URL(profile.linkedin).pathname}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <PrintButton />
          {profile.resume && (
            <a href={profile.resume} download="Soham_Walam_Resume.pdf" className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background">
              <FileText className="size-3.5" /> Resume PDF
            </a>
          )}
        </div>
      </header>

      <p className="text-sm leading-relaxed">{lens?.pitch ?? profile.about[0]}</p>

      {lens && (
        <section>
          <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Proof for {lens.label} roles</h2>
          <ul className="divide-y rounded-md border">
            {lens.proof.map((p) => (
              <li key={p.text}>
                <Link href={p.href} className="group flex items-start justify-between gap-3 p-3 text-sm hover:bg-muted/50 print:py-1">
                  <span>{p.text}</span>
                  <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Highlights</h2>
        <ul className="grid gap-2 sm:grid-cols-3">
          {top.map((p) => (
            <li key={p.slug} className="rounded-md border p-3 print:p-2">
              <Link href={`/projects/${p.slug}`} className="font-semibold hover:underline">{p.title}</Link>
              <p className="text-xs text-muted-foreground">{p.tagline}</p>
              {(p.featured ?? p.highlights?.[0]) && (
                <p className="mt-1 font-mono text-xs">
                  <span className="font-semibold">{(p.featured ?? p.highlights![0]).value}</span> {(p.featured ?? p.highlights![0]).label}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Experience</h2>
        <ul className="space-y-2.5 print:space-y-1">
          {experience.flatMap((e) =>
            e.positions.map((p) => (
              <li key={`${e.company}-${p.title}`}>
                <p className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <span>
                    <span className="font-semibold">{p.title}</span> · {e.company}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">{p.period}</span>
                </p>
                {p.bullets[0] && <p className="text-xs text-muted-foreground">{p.bullets[0]}</p>}
              </li>
            )),
          )}
        </ul>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 print:gap-4">
        <div>
          <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Skills</h2>
          <ul className="space-y-1 text-xs">
            {stack.map((g) => (
              <li key={g.group}>
                <span className="font-medium">{g.group}:</span> <span className="text-muted-foreground">{g.items.join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4 print:space-y-2">
          <div>
            <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Awards</h2>
            <ul className="space-y-0.5 text-xs">
              {wins.map((a) => (
                <li key={a.title}>
                  {a.title.replace("Winner — ", "Winner, ")} <span className="text-muted-foreground">· {a.org}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Education</h2>
            {educationList.map((e) => (
              <p key={e.school} className="text-xs">
                <span className="font-medium">{e.degree}</span>
                <br />
                <span className="text-muted-foreground">
                  {e.school} · {e.period}
                </span>
              </p>
            ))}
          </div>
        </div>
      </section>

      {lens && (
        <section className="print:hidden">
          <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">See it work</h2>
          <Demo id={lens.demo} />
        </section>
      )}

      <FitCheck />
    </article>
  );
}
