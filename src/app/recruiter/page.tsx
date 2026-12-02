import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { awards, educationList, experience, profile, projects, techStack } from "@/data/profile";

export const metadata: Metadata = { title: "Recruiter view", description: `One-page summary of ${profile.name}` };

/** One-screen, print-friendly summary for hiring: role, highlights, experience, skills, contact. */
export default function RecruiterPage() {
  const top = projects.filter((p) => p.highlights?.length || p.featured).slice(0, 3);
  const wins = awards.filter((a) => a.category === "win");

  return (
    <article className="space-y-6 p-4 sm:p-6 print:p-0 print:text-[11px]">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="text-sm text-muted-foreground">
            {profile.roles[0]} · {profile.currentRole.title} @ {profile.currentRole.company} · {profile.location}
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

      <p className="text-sm leading-relaxed">{profile.about[0]}</p>

      <section>
        <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Highlights</h2>
        <ul className="grid gap-2 sm:grid-cols-3">
          {top.map((p) => (
            <li key={p.slug} className="rounded-md border p-3">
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
        <ul className="space-y-2.5">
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

      <section className="grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Skills</h2>
          <ul className="space-y-1 text-xs">
            {techStack.map((g) => (
              <li key={g.group}>
                <span className="font-medium">{g.group}:</span> <span className="text-muted-foreground">{g.items.join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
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
    </article>
  );
}
