import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { CountUp } from "@/components/count-up";
import { CursorStudio } from "@/components/cursor-studio";
import { TypedText } from "@/components/typed-text";
import { ProjectPreview } from "@/components/project-preview";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, Briefcase, FileText, GraduationCap, Mail, MapPin, Star } from "lucide-react";
import { CommandMenu, type CommandItem } from "@/components/command-menu";
import { AwardCard } from "@/components/award-card";
import { CareerTimeline, type TimelineRow } from "@/components/career-timeline";
import { CopyButton } from "@/components/copy-button";
import { Demo } from "@/components/demos";
import { DemoTabs } from "@/components/demo-tabs";
import { FlipText } from "@/components/flip-text";
import { FlowExplorer } from "@/components/flow-explorer";
import { GitHubGraph } from "@/components/github-graph";
import { GitHubIcon, LinkedInIcon, VerifiedIcon } from "@/components/icons";
import { LightboxButton } from "@/components/lightbox";
import { LinkChips } from "@/components/link-chips";
import { WithMentions } from "@/components/project-mention";
import { LayeredCover } from "@/components/layered-cover";
import { RobotCover } from "@/components/robot-cover";
import { SkillExplorer, type SkillUse } from "@/components/skill-explorer";
import { TechIcon } from "@/components/tech-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { ThemePicker } from "@/components/theme-picker";
import { ContactButton } from "@/components/contact-button";
import { Bullets, Collapsible, Section, Tag, Unavailable } from "@/components/ui";
import { postHref, visiblePosts } from "@/data/posts";
import {
  awards,
  certifications,
  educationList,
  experience,
  openSource,
  profile,
  projects,
  roleLenses,
  showcaseRepos,
  techStack,
  testimonials,
} from "@/data/profile";
import { getContributionTotal, getCrateStats, getDevtoPosts, getLastPush, getLatestCommit, getPypiStats, getRepos, timeAgo } from "@/lib/live";

export function GitHubSection() {
  return (
    <Section id="github" title="GitHub">
      <GitHubGraph username={profile.githubUsername} profileUrl={profile.github} />
    </Section>
  );
}

export async function Header() {
  const crate = await getCrateStats("rosfix");
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur print:hidden">
      <div className="mx-auto flex h-12 max-w-3xl items-center justify-between border-x px-4 xl:max-w-6xl">
        <a href="/" className="font-mono text-sm font-semibold tracking-tight">
          {profile.initials.toLowerCase()}
          <span className="text-muted-foreground">.dev</span>
        </a>
        <nav className="flex items-center gap-1">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <GitHubIcon className="size-4" />
          </a>
          {profile.registries.map((r) => (
            <a
              key={r.label}
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={r.label}
              title={r.label}
              className="hidden size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:grid"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.logo} alt="" width={18} height={18} className="size-[18px] object-contain" />
            </a>
          ))}
          <ThemeToggle />
          <ContactButton />
          <CommandMenu items={commandItems(crate?.version ?? null)} email={profile.email} />
        </nav>
      </div>
    </header>
  );
}

function commandItems(rosfixVersion: string | null): CommandItem[] {
  return [
  { group: "Pages", label: "Home", href: "/" },
  { group: "Pages", label: "Overview", href: "/overview" },
  { group: "Pages", label: "Experience", href: "/experience" },
  { group: "Pages", label: "Projects", href: "/projects" },
  { group: "Pages", label: "Awards", href: "/awards" },
  { group: "Pages", label: "Writing", href: "/writing" },
  { group: "Pages", label: "Recruiter view", href: "/recruiter" },
  { group: "Pages", label: "Shipping log", href: "/log" },
  { group: "Pages", label: "How the chat is tested", href: "/evals" },
  ...projects.map((p) => ({ group: "Projects", label: p.title, href: `/projects/${p.slug}` })),
  ...visiblePosts().map((p) => ({ group: "Writing", label: p.title, href: postHref(p) })),
  { group: "Links", label: "GitHub", href: profile.github },
  { group: "Links", label: "LinkedIn", href: profile.linkedin },
  { group: "Links", label: "dev.to", href: profile.devto },
  ...profile.registries.map((r) => ({ group: "Links", label: r.label, href: r.href })),
  ...(profile.resume ? [{ group: "Links", label: "Download resume (PDF)", href: profile.resume }] : []),
  { group: "Actions", label: "Copy email", action: "copy-email" as const },
  { group: "Actions", label: "Toggle theme", action: "toggle-theme" as const },
  { group: "Actions", label: "Open a random project", action: "random-project" as const },
  { group: "Actions", label: "Open terminal (`)", action: "open-terminal" as const },
  { group: "Actions", label: "Contact Soham", action: "open-contact" as const },
  ...(rosfixVersion ? [{ group: "ROSFix", label: `rosfix --version: ${rosfixVersion} (crates.io)`, href: "https://crates.io/crates/rosfix" }] : []),
  { group: "ROSFix", label: "Copy: pip install rosfix", action: "copy" as const, value: "pip install rosfix" },
  { group: "ROSFix", label: "Copy: cargo install rosfix", action: "copy" as const, value: "cargo install rosfix" },
  ];
}

export function Cover() {
  return (
    <>
      <LayeredCover />
      <RobotCover intro={{ name: profile.name, title: profile.roles[0] }} />
    </>
  );
}

export function ProfileHeader() {
  return (
    <div className="flex border-b">
      <div className="shrink-0 border-r p-1">
        <Image
          src={profile.avatar}
          alt={profile.name}
          width={144}
          height={144}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 640px) 144px, 112px"
          className="size-28 rounded-full bg-muted ring-1 ring-edge ring-offset-2 ring-offset-background sm:size-36"
        />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="stripes flex-1 border-b" aria-hidden="true" />
        <div className="border-b px-4 py-2">
          <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
            {profile.name}
            <VerifiedIcon className="size-5" />
          </h1>
        </div>
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 px-4 py-2">
          <span className="font-mono text-sm text-muted-foreground">
            <FlipText words={profile.roles} />
          </span>
          {profile.status && (
            <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {profile.status}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function Overview() {
  const rows = [
    {
      icon: Briefcase,
      content: (
        <>
          {profile.currentRole.title} @ <span className="font-medium text-foreground">{profile.currentRole.company}</span>
        </>
      ),
    },
    { icon: GraduationCap, content: profile.education },
    { icon: MapPin, content: profile.location },
    {
      icon: Mail,
      content: (
        <span className="inline-flex items-center gap-1">
          <a href={`mailto:${profile.email}`} className="underline-offset-4 hover:underline">
            {profile.email}
          </a>
          <CopyButton value={profile.email} label="Copy email" />
        </span>
      ),
    },
  ];
  return (
    <ul className="space-y-2 p-4 text-sm text-muted-foreground">
      {rows.map(({ icon: Icon, content }, i) => (
        <li key={i} className="flex items-center gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-md border bg-muted/50">
            <Icon className="size-3.5" />
          </span>
          <span>{content}</span>
        </li>
      ))}
    </ul>
  );
}

export function Socials() {
  const links = [
    { href: profile.github, label: "GitHub", handle: `@${profile.githubUsername}`, Icon: GitHubIcon },
    { href: profile.linkedin, label: "LinkedIn", handle: "Soham Walam", Icon: LinkedInIcon },
    { href: `mailto:${profile.email}`, label: "Email", handle: "Say hello", Icon: Mail },
    ...(profile.resume ? [{ href: profile.resume, label: "Resume", handle: "Download PDF", Icon: FileText }] : []),
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2">
      {links.map(({ href, label, handle, Icon }, i) => (
        <a
          key={label}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          download={href.endsWith(".pdf") ? "Soham_Walam_Resume.pdf" : undefined}
          className={`group flex items-center gap-3 border-b p-4 transition-colors hover:bg-muted/50 ${
            i % 2 === 0 ? "sm:border-r" : ""
          }`}
        >
          <span className="grid size-9 place-items-center rounded-lg border bg-muted/50">
            <Icon className="size-4" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium">{label}</span>
            <span className="block text-xs text-muted-foreground">{handle}</span>
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      ))}
    </div>
  );
}

/** Shared-editor headline: each project's cursor claims its phrase and pins its headline number. */
export function WhatIBuild() {
  const featured = (slug: string) => projects.find((p) => p.slug === slug)?.featured;
  const examined = projects.find((p) => p.slug === "jree")?.highlights?.find((h) => h.label === "students examined")?.value;
  const rosfix = featured("rosfix");
  const hostbound = featured("hostbound");
  return (
    <CursorStudio
      badges={{
        rosfix: { label: rosfix ? `${rosfix.value} faults caught` : "ROSFix", href: "/projects/rosfix" },
        jree: { label: examined ? `${examined} students examined` : "JREE", href: "/projects/jree" },
        hostbound: { label: hostbound ? `${hostbound.value} attacks contained` : "HostBound", href: "/projects/hostbound" },
      }}
    />
  );
}

/** Entry point to the recruiter view, tailored by role (see roleLenses in data/profile.ts). */
export function HiringStrip() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
      <span className="text-sm font-medium">Hiring?</span>
      <span className="text-sm text-muted-foreground">One-page brief for your role:</span>
      <span className="flex flex-wrap gap-1.5">
        {roleLenses.map((l) => (
          <Link
            key={l.id}
            href={`/recruiter?role=${l.id}`}
            className="group inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted"
          >
            {l.label}
            <ArrowRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </span>
    </div>
  );
}

/** One live demo per kind of role, picked by tab (see roleLenses[].demo). */
export function TryItSection() {
  return (
    <Section id="try-it" title="Try it">
      <DemoTabs tabs={roleLenses.map((l) => ({ id: l.id, label: l.label, panel: <Demo id={l.demo} /> }))} />
    </Section>
  );
}

export function FeaturedWork() {
  const featured = projects.filter((p) => p.featured);
  return (
    <Section id="featured" title="Featured work">
      {/* Columns follow the number of featured projects, so there is never an empty column. */}
      <div className={`grid ${["", "sm:grid-cols-1", "sm:grid-cols-2", "sm:grid-cols-3"][Math.min(featured.length, 3)]}`}>
        {featured.map((p, i) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            data-spotlight
            data-context-href={`/projects/${p.slug}`}
            data-context-label={p.title}
            className={`group relative flex flex-col gap-3 border-b p-4 transition-colors hover:bg-muted/50 sm:border-b-0 ${i < featured.length - 1 ? "sm:border-r" : ""}`}
          >
            <span className="font-mono text-[11px] text-muted-foreground">{p.kind}</span>
            <span className="flex items-center gap-1 font-semibold">
              <ViewTransition name={`project-title-${p.slug}`}>
                <span>{p.title}</span>
              </ViewTransition>
              <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="text-sm leading-snug text-muted-foreground">{p.tagline}</span>
            {p.featured && (
              <span className="mt-auto pt-2">
                <span className="block font-mono text-2xl font-semibold tracking-tight">
                  <CountUp value={p.featured.value} />
                </span>
                <span className="block text-xs text-muted-foreground">{p.featured.label}</span>
              </span>
            )}
            <ProjectPreview slug={p.slug} />
          </Link>
        ))}
      </div>
    </Section>
  );
}

export async function NowSection() {
  const [crate, push] = await Promise.all([getCrateStats("rosfix"), getLastPush(profile.githubUsername)]);
  return (
    <Section id="now" title="Now">
      <div className="p-4">
        <ul className="space-y-1.5 text-[15px] text-muted-foreground">
          {profile.now.items.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-muted-foreground/60">→</span>
              <span>
                <WithMentions text={item} />
              </span>
            </li>
          ))}
        </ul>
        {(crate || push) && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 font-mono text-xs text-muted-foreground">
            {crate && (
              <a href="https://crates.io/crates/rosfix" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                ROSFix v{crate.version} released {timeAgo(crate.updated)}
              </a>
            )}
            {push && (
              <a href={push.html_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
                <span className="size-1.5 rounded-full bg-sky-500" />
                Last push: {push.name}, {timeAgo(push.pushed_at)}
              </a>
            )}
          </div>
        )}
        <p className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-xs text-muted-foreground/70">
          <span>Updated {profile.now.updated}</span>
          <Link href="/log" className="hover:text-foreground">
            Shipping log →
          </Link>
        </p>
      </div>
    </Section>
  );
}

export async function ReposSection() {
  const repos = await getRepos(profile.githubUsername, showcaseRepos);
  if (repos.length === 0) {
    return (
      <Section id="repos" title="Repositories">
        <Unavailable what="Live repository data" href={profile.github} linkLabel="Browse on GitHub" />
      </Section>
    );
  }
  return (
    <Section id="repos" title="Repositories">
      <div className="grid sm:grid-cols-2">
        {repos.map((r, i) => (
          <a
            key={r.name}
            href={r.html_url}
            target="_blank"
            rel="noopener noreferrer"
            data-spotlight
            data-context-href={r.html_url}
            data-context-label={r.name}
            className={`group flex flex-col gap-2 border-b p-4 transition-colors hover:bg-muted/50 ${i % 2 === 0 ? "sm:border-r" : ""}`}
          >
            <span className="flex items-center gap-1 font-mono text-sm font-medium">
              {r.name}
              <ArrowUpRight className="size-3.5 text-muted-foreground" />
            </span>
            {r.description && <span className="line-clamp-2 text-xs text-muted-foreground">{r.description}</span>}
            <span className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
              {r.language && (
                <span className="inline-flex items-center gap-1">
                  <TechIcon name={r.language} className="size-3" />
                  {r.language}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Star className="size-3" />
                {r.stargazers_count}
              </span>
              <span>Updated {formatMonth(r.pushed_at)}</span>
            </span>
          </a>
        ))}
      </div>
    </Section>
  );
}

function formatMonth(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function About() {
  return (
    <Section id="about" title="About">
      <div className="space-y-3 p-4 text-[15px] leading-relaxed text-muted-foreground">
        {profile.about.map((p) => (
          <p key={p}>
            <WithMentions text={p} />
          </p>
        ))}
      </div>
    </Section>
  );
}

/** For each stack skill, the roles and projects that mention it (as a tag or a whole word in their text). */
function skillUses(): Record<string, SkillUse[]> {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const sources: { label: string; href: string; tags: string[]; text: string }[] = [
    ...experience.map((e) => ({
      label: e.company,
      href: "/experience#experience",
      tags: e.positions.flatMap((p) => p.skills),
      text: e.positions.flatMap((p) => p.bullets).join(" "),
    })),
    ...projects.map((p) => ({
      label: p.title,
      href: `/projects/${p.slug}`,
      tags: p.stack,
      text: [p.tagline, ...p.description, ...(p.sections?.flatMap((s) => s.body) ?? [])].join(" "),
    })),
  ];
  const out: Record<string, SkillUse[]> = {};
  for (const skill of techStack.flatMap((g) => g.items)) {
    const re = new RegExp(`(^|[^A-Za-z0-9])${escape(skill)}([^A-Za-z0-9]|$)`, "i");
    out[skill] = sources
      .filter((s) => s.tags.some((t) => t.toLowerCase() === skill.toLowerCase()) || re.test(s.text))
      .map(({ label, href }) => ({ label, href }));
  }
  return out;
}

export function TechStack() {
  return (
    <Section id="stack" title="Stack">
      <SkillExplorer groups={techStack} uses={skillUses()} />
    </Section>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Aug 2026 – Present" -> "5 mos" (both months inclusive). Returns "" if the period can't be parsed. */
function duration(period: string, now = new Date()) {
  const [from, to] = period.split("–").map((s) => s.trim());
  const parse = (s: string) => {
    if (/present/i.test(s)) return now.getUTCFullYear() * 12 + now.getUTCMonth();
    const [m, y] = s.split(" ");
    const mi = MONTHS.indexOf(m?.slice(0, 3));
    return mi < 0 || !y ? NaN : Number(y) * 12 + mi;
  };
  const months = parse(to ?? "") - parse(from ?? "") + 1;
  if (!Number.isFinite(months) || months <= 0) return "";
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

const toMonth = (s: string) => {
  const [m, y] = s.trim().split(" ");
  const mi = MONTHS.indexOf(m?.slice(0, 3));
  return mi < 0 || !y ? NaN : Number(y) * 12 + mi;
};

/** Career timeline built only from dated entries already on the site. */
export function TimelineSection() {
  const now = new Date();
  const end = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const edu = educationList[0];
  const [eduFrom, eduTo] = edu.period.split("–").map(toMonth);

  const rows: TimelineRow[] = [
    { label: "DJ Sanghvi College of Engineering", sublabel: "B.Tech, CSE (Data Science)", kind: "education", spans: [{ from: eduFrom, to: Math.min(end, eduTo), current: eduTo > end }] },
    // Oldest role first, so the chart reads top to bottom in time order.
    ...[...experience].reverse().flatMap((e) =>
      e.positions.map((p) => {
        const [from, to] = p.period.split("–");
        const current = /present/i.test(to);
        return { label: e.company, sublabel: p.title, kind: "work" as const, spans: [{ from: toMonth(from), to: current ? end : toMonth(to), current }] };
      }),
    ),
    {
      label: "Certifications",
      sublabel: `${certifications.filter((c) => Number.isFinite(toMonth(c.date))).length} dated`,
      kind: "cert",
      points: certifications.filter((c) => Number.isFinite(toMonth(c.date))).map((c) => ({ at: toMonth(c.date), label: `${c.title} (${c.org})` })),
    },
    // Supervision PR #1988 was merged on 2026-02-20 (GitHub).
    { label: "Open source", sublabel: "Merged contributions", kind: "oss", points: [{ at: 2026 * 12 + 1, label: "Roboflow Supervision PR #1988 merged" }] },
  ];

  return (
    <Section id="timeline" title="Timeline">
      <CareerTimeline start={eduFrom} end={end} rows={rows} />
    </Section>
  );
}

export function ExperienceSection() {
  return (
    <Section id="experience" title="Experience">
      <div className="divide-y">
        {experience.map((exp) => (
          <div key={exp.company} className="p-4">
            <div className="mb-3 flex items-center gap-3">
              {exp.logo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={exp.logo} alt="" width={24} height={24} className="size-6 rounded-md border bg-white object-contain p-0.5" />
              ) : (
                <span className="grid size-6 place-items-center rounded-md border bg-muted/50 font-mono text-[10px] font-semibold">
                  {exp.company.slice(0, 2).toUpperCase()}
                </span>
              )}
              <h3 className="font-semibold">{exp.company}</h3>
              {exp.current && (
                <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  Now
                </span>
              )}
            </div>
            <div className="ml-3 space-y-4 border-l pl-6">
              {exp.positions.map((pos) => {
                const header = (
                  <>
                    <h4 className="font-medium">{pos.title}</h4>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {[pos.type, pos.period, duration(pos.period), exp.location].filter(Boolean).join(" · ")}
                    </p>
                  </>
                );
                return (
                  <div key={pos.title}>
                    {pos.bullets.length > 0 ? (
                      <Collapsible summary={header} defaultOpen={exp.current}>
                        <Bullets items={pos.bullets} />
                      </Collapsible>
                    ) : (
                      header
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {pos.skills.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {exp.flow && (
              <div className="mt-4 rounded-lg border">
                <p className="border-b px-4 py-2 text-sm font-semibold">{exp.flow.title}</p>
                <FlowExplorer steps={exp.flow.steps} />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

export function ProjectsSection() {
  return (
    <Section id="projects" title="Projects">
      <div className="divide-y">
        {projects.map((p, i) => (
          <div key={p.title} className="p-4" data-context-href={`/projects/${p.slug}`} data-context-label={p.title}>
            {p.links && <LinkChips links={p.links} className="mb-3 justify-end" />}
            <Collapsible
              defaultOpen={i === 0}
              summary={
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-semibold">{p.title}</h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {p.kind} · {p.year}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{p.tagline}</p>
                </div>
              }
            >
              <Bullets items={p.description} />
              <Link
                href={`/projects/${p.slug}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
              >
                Read more <ArrowRight className="size-3.5" />
              </Link>
            </Collapsible>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function OpenSourceSection() {
  return (
    <Section id="open-source" title="Open Source">
      <div className="divide-y">
        {openSource.map((o) => {
          const body = (
            <>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="flex items-center gap-1 font-semibold">
                  {o.title}
                  {o.href && <ArrowUpRight className="size-3.5 text-muted-foreground" />}
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {o.note} · {o.year}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{o.description}</p>
            </>
          );
          return o.href ? (
            <a key={o.title} href={o.href} target="_blank" rel="noopener noreferrer" className="block p-4 transition-colors hover:bg-muted/50">
              {body}
            </a>
          ) : (
            <div key={o.title} className="p-4">
              {body}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export async function AwardsSection() {
  const repoNames = awards.map((a) => a.proof?.match(/github\.com\/[^/]+\/([^/?#]+)/)?.[1]).filter((n): n is string => Boolean(n));
  const repos = await getRepos(profile.githubUsername, repoNames);
  return (
    <Section id="awards" title="Awards">
      <ul className="divide-y">
        {awards.map((a) => {
          const repo = repos.find((r) => r.html_url === a.proof);
          const back = a.proof || a.story ? { story: a.story, repoName: repo?.name, repoDescription: repo?.description, language: repo?.language, href: a.proof } : undefined;
          const photo = a.image ? findPublicImage(`certs/${a.image}`) : null;
          return (
            <li key={a.title} className="flex items-center">
              <div className="min-w-0 flex-1">
                <AwardCard title={a.title} org={a.org} back={back} />
              </div>
              {photo && (
                <div className="pr-4">
                  <LightboxButton src={photo} alt={`${a.title} certificate`} label="Certificate" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Returns the public URL of public/<base>.{jpg,png,webp} if the file exists (checked at build time). */
function findPublicImage(base: string): string | null {
  for (const ext of ["jpg", "png", "webp"]) {
    if (existsSync(join(process.cwd(), "public", `${base}.${ext}`))) return `/${base}.${ext}`;
  }
  return null;
}

export function CertificationsSection() {
  return (
    <Section id="certifications" title="Certifications">
      <ul className="grid sm:grid-cols-2">
        {certifications.map((c, i) => {
          const src = c.image ? findPublicImage(`certs/${c.image}`) : null;
          return (
            <li key={c.title} className={`border-b px-4 py-3 ${i % 2 === 0 ? "sm:border-r" : ""}`}>
              <div className="flex items-center gap-3">
                {c.logo ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={c.logo} alt="" width={20} height={20} className="size-5 shrink-0 object-contain" />
                ) : (
                  <BadgeCheck className="size-4 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.title}</p>
                  {(c.org || c.date) && (
                    <p className="text-xs text-muted-foreground">{[c.org, c.date].filter(Boolean).join(" · ")}</p>
                  )}
                </div>
                {src && <LightboxButton src={src} alt={`${c.title} certificate`} />}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function EducationSection() {
  return (
    <Section id="education" title="Education">
      {educationList.map((e) => (
        <div key={e.school} className="flex items-start gap-3 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-muted/50">
            <GraduationCap className="size-4" />
          </span>
          <div>
            <h3 className="font-semibold">{e.school}</h3>
            <p className="text-sm text-muted-foreground">{e.degree}</p>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              {e.period} · {e.location}
            </p>
          </div>
        </div>
      ))}
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="print:hidden flex flex-col items-center gap-1 p-6 text-center text-xs text-muted-foreground">
      {/* Sign-off typed in like the headline at the top, so the page opens and closes the same way. */}
      <p className="mb-2 font-mono text-[11px] text-muted-foreground">
        <TypedText text="— end of work.md · saved by soham" speed={35} />
      </p>
      <p>
        Built by <span className="font-medium text-foreground">{profile.name}</span> with Next.js &amp; Tailwind CSS.
      </p>
      <p className="font-mono">© {new Date().getFullYear()} · {profile.location}</p>
      <div className="mt-3">
        <ThemePicker />
      </div>
    </footer>
  );
}

/** Overview tiles: live, linked snapshots of what Soham is doing, with real numbers from public APIs. */
export async function BentoSection() {
  const devtoUser = new URL(profile.devto).pathname.slice(1);
  const [crate, pypi, contributions, posts, commit, hbCrate, hbPypi] = await Promise.all([
    getCrateStats("rosfix"),
    getPypiStats("rosfix"),
    getContributionTotal(profile.githubUsername),
    getDevtoPosts(devtoUser),
    getLatestCommit(profile.githubUsername),
    getCrateStats("hostbound"),
    getPypiStats("hostbound"),
  ]);
  const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
  const wins = awards.filter((a) => a.category === "win");
  const merged = openSource.find((o) => o.note.startsWith("Merged"));

  const tiles: { href: string; external?: boolean; eyebrow: string; title: React.ReactNode; detail: React.ReactNode; wide?: boolean; full?: boolean; live?: boolean }[] = [
    {
      href: "/experience#experience",
      eyebrow: "Currently",
      title: profile.currentRole.company,
      detail: `${profile.currentRole.title} · shipping JREE`,
      wide: true,
    },
    ...(crate
      ? [{
          href: "/projects/rosfix",
          eyebrow: `ROSFix v${crate.version}`,
          live: true,
          title: `${(crate.downloads + (pypi?.total ?? 0)).toLocaleString("en-US")} downloads`,
          detail: pypi?.total != null
            ? `crates.io + PyPI · ${pypi.lastMonth.toLocaleString("en-US")} on PyPI this month`
            : `crates.io total${pypi ? ` · ${pypi.lastMonth.toLocaleString("en-US")} on PyPI this month` : ""}`,
        }]
      : []),
    ...(hbCrate
      ? [{
          href: "/projects/hostbound",
          eyebrow: `HostBound v${hbCrate.version}`,
          live: true,
          title: `${(hbCrate.downloads + (hbPypi?.total ?? 0)).toLocaleString("en-US")} downloads`,
          detail: "crates.io + PyPI · 22/22 hostile guests contained",
        }]
      : []),
    ...(contributions !== null
      ? [{
          href: profile.github,
          external: true,
          eyebrow: "GitHub",
          live: true,
          title: `${contributions.toLocaleString("en-US")} contributions`,
          detail: "in the last year",
        }]
      : []),
    {
      href: "/awards#awards",
      eyebrow: "Hackathons",
      title: `${wins.length}× winner`,
      detail: wins.map((w) => w.title.replace("Winner — ", "").split(" — ")[0]).slice(0, 3).join(", ") + "…",
    },
    ...(merged
      ? [{ href: merged.href ?? "/projects#open-source", external: true, eyebrow: "Open source", title: merged.title, detail: "Pull request merged" }]
      : []),
    ...(commit
      ? [{
          href: commit.url,
          external: true,
          eyebrow: `Currently building · ${commit.repo}`,
          title: commit.message,
          detail: `Latest commit ${timeAgo(commit.date)}`,
          full: true,
          live: true,
        }]
      : []),
    ...(latest
      ? [{ href: latest.url ?? `/writing/${latest.slug}`, external: Boolean(latest.url), eyebrow: "Latest writing", title: latest.title, detail: latest.summary, full: true }]
      : []),
  ];

  return (
    <section id="at-a-glance" aria-label="At a glance" className="flex snap-x snap-mandatory gap-px overflow-x-auto border-b bg-edge sm:grid sm:grid-cols-3 sm:overflow-visible">
      {tiles.map((t) => (
        <Link
          key={t.eyebrow}
          href={t.href}
          {...(t.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          data-spotlight
          className={`group flex min-h-28 w-[80%] shrink-0 snap-start flex-col justify-between gap-2 bg-background p-4 transition-colors hover:bg-muted/40 sm:w-auto ${t.full ? "sm:col-span-3" : t.wide ? "sm:col-span-2" : ""}`}
        >
          <span className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 truncate">
              {t.live && (
                <span className="relative flex size-1.5 shrink-0" title="Live data">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
              )}
              {t.eyebrow}
            </span>
            <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
          <span>
            <span className="line-clamp-1 font-semibold tracking-tight">{t.title}</span>
            <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{t.detail}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}

/**
 * Stack by year: one column per year with the skills used that year (in roles active that year,
 * projects from that year, or certifications earned that year). Skills used for the first time
 * that year are marked "new". Built only from data already on the site.
 */
export function SkillsOverTime() {
  const now = new Date().getUTCFullYear();
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mentions = (skill: string, tags: string[], text: string) =>
    tags.some((t) => t.toLowerCase() === skill.toLowerCase()) || new RegExp(`(^|[^A-Za-z0-9])${escape(skill)}([^A-Za-z0-9]|$)`, "i").test(text);

  const sources = [
    ...experience.flatMap((e) =>
      e.positions.map((p) => {
        const [from, to] = p.period.split("–");
        const fromY = Math.floor(toMonth(from) / 12);
        const toY = /present/i.test(to) ? now : Math.floor(toMonth(to) / 12);
        return { label: e.company, years: Array.from({ length: toY - fromY + 1 }, (_, i) => fromY + i), tags: p.skills, text: p.bullets.join(" ") };
      }),
    ),
    ...projects.map((p) => ({ label: p.title, years: [Number(p.year)], tags: p.stack, text: [p.tagline, ...p.description].join(" ") })),
    ...certifications
      .filter((c) => Number.isFinite(toMonth(c.date)))
      .map((c) => ({ label: c.title, years: [Math.floor(toMonth(c.date) / 12)], tags: [], text: `${c.title} ${c.org}` })),
  ];

  const skills = techStack.flatMap((g) => g.items);
  const byYear = new Map<number, { skill: string; from: string[] }[]>();
  for (const skill of skills) {
    for (const s of sources.filter((src) => mentions(skill, src.tags, src.text))) {
      for (const y of s.years) {
        const list = byYear.get(y) ?? [];
        const entry = list.find((e) => e.skill === skill);
        if (entry) entry.from.push(s.label);
        else list.push({ skill, from: [s.label] });
        byYear.set(y, list);
      }
    }
  }
  // Every year from the first one, so gaps (e.g. a year of coursework only) still show.
  const first = Math.min(...byYear.keys());
  const years = Array.from({ length: now - first + 1 }, (_, i) => first + i);
  const certsIn = (y: number) => certifications.filter((c) => Math.floor(toMonth(c.date) / 12) === y);
  const seen = new Set<string>();
  const columns = years.map((y) => {
    const list = (byYear.get(y) ?? []).sort((a, b) => b.from.length - a.from.length || a.skill.localeCompare(b.skill));
    const items = list.map((e) => ({ ...e, isNew: !seen.has(e.skill) }));
    items.forEach((e) => seen.add(e.skill));
    return { year: y, items, newCount: items.filter((e) => e.isNew).length, certs: certsIn(y) };
  });

  return (
    <Section id="skills-over-time" title="Stack by year">
      <p className="px-4 pt-4 text-sm text-muted-foreground">
        Skills used each year in roles, projects and certifications. <span className="font-medium text-foreground">New</span> marks the first year a skill appears. Hover a skill to see where it was used.
      </p>
      <div className={`mt-4 grid gap-px border-t bg-edge p-px sm:grid-cols-2 ${["", "lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4", "lg:grid-cols-5"][Math.min(columns.length, 5)]}`}>
        {columns.map((c) => (
          <div key={c.year} className="bg-background p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <p className="font-mono text-lg font-semibold">{c.year}</p>
              <p className="text-[11px] text-muted-foreground">
                {c.items.length ? `${c.items.length} skill${c.items.length > 1 ? "s" : ""}` : "Coursework"}{c.newCount ? ` · ${c.newCount} new` : ""}
              </p>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {c.items.map((e) => (
                <li
                  key={e.skill}
                  title={`${e.skill} in ${c.year}: ${[...new Set(e.from)].join(", ")}`}
                  className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] ${e.isNew ? "border-accent/60 bg-accent/10 text-foreground" : "bg-muted/40 text-muted-foreground"}`}
                >
                  <TechIcon name={e.skill} className="size-3" />
                  {e.skill}
                  {e.isNew && <span className="text-[9px] font-semibold tracking-wide text-accent uppercase">new</span>}
                </li>
              ))}
            </ul>
            {c.certs.length > 0 && (
              <p className="mt-3 border-t pt-2 text-[11px] leading-snug text-muted-foreground">
                <span className="font-medium text-foreground">{c.certs.length} certificate{c.certs.length > 1 ? "s" : ""}:</span>{" "}
                {c.certs.map((x) => x.title).join(" · ")}
              </p>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

/** Quotes from people Soham has worked with. Hidden until profile.ts has at least one. */
export function TestimonialsSection() {
  if (!testimonials.length) return null;
  return (
    <Section id="testimonials" title="What people say">
      <ul className="grid gap-px bg-edge p-px sm:grid-cols-2">
        {testimonials.map((t) => (
          <li key={t.name} className="bg-background p-4">
            <figure>
              <blockquote className="text-[15px] leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="mt-3 text-sm">
                {t.href ? (
                  <a href={t.href} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                    {t.name}
                  </a>
                ) : (
                  <span className="font-medium">{t.name}</span>
                )}
                <span className="text-muted-foreground"> · {t.role}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
