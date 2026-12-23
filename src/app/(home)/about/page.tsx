import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LocalTime } from "@/components/home/bits";
import { StudioFooter } from "@/components/studio/chrome";
import { TechIcon } from "@/components/tech-icon";
import { awards, certifications, educationList, experience, openSource, profile, techStack } from "@/data/profile";

// Rebuilt daily so the length of the current role stays right.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: `About — ${profile.name}`,
  description: profile.about[0],
};

/** "Aug 2026 – Present" → "2026–Now", "Jan 2026 – Jun 2026" → "2026". */
function years(period: string) {
  const [from, to = ""] = period.split(/\s+[–-]\s+/);
  const a = from.match(/\d{4}/)?.[0] ?? from;
  const b = /present/i.test(to) ? "Now" : (to.match(/\d{4}/)?.[0] ?? "");
  return !b || a === b ? a : `${a}–${b}`;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Aug 2026" as a month count, or null. */
function month(text: string) {
  const m = text.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/);
  const i = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
  return m && i >= 0 ? Number(m[2]) * 12 + i : null;
}

/** Month range and length of a role: "Aug 2026 – Present", "5 mos". */
function months(period: string) {
  const [from, to = ""] = period.split(/\s+[–-]\s+/);
  const now = new Date();
  const a = month(from);
  const b = /present/i.test(to) ? now.getFullYear() * 12 + now.getMonth() : month(to);
  const n = a !== null && b !== null ? b - a + 1 : 0;
  const length = n <= 0 ? "" : n < 12 ? `${n} mo${n > 1 ? "s" : ""}` : `${Math.floor(n / 12)} yr${n >= 24 ? "s" : ""}${n % 12 ? ` ${n % 12} mo` : ""}`;
  return { range: period.replace(/\s+[–-]\s+/, " – "), length };
}

/** The first claim of a bullet: up to the first colon or full stop. */
function lead(text: string) {
  const cut = text.search(/(:\s)|(\.\s(?=[A-Z]))/);
  return (cut === -1 ? text : text.slice(0, cut)).replace(/\.$/, "") + ".";
}

const wins = awards.filter((a) => a.category === "win");

export default function About() {
  return (
    <>
      <main id="main" className="mx-auto max-w-3xl px-5 pt-28">
        <header className="studio-in">
          <h1 data-layer="Title" className="text-[40px] leading-none font-medium tracking-[-0.035em]">
            About
          </h1>
          <p className="mt-3 text-[19px] text-muted-foreground">AI engineer who ships to real users.</p>
        </header>

        <div className="studio-in mt-12 max-w-[34rem] space-y-5 text-[17px] leading-relaxed" style={{ "--d": 1 } as React.CSSProperties}>
          {profile.about.map((p, i) => (
            <p key={p} data-layer={`Paragraph ${i + 1}`} className={i ? "text-muted-foreground" : ""}>
              {p}
            </p>
          ))}
          <p>
            <a href={`mailto:${profile.email}`} className="font-medium underline decoration-edge underline-offset-4 hover:decoration-foreground">
              {profile.email}
            </a>
          </p>
        </div>

        <Row label="Now">
          <div data-layer="Status card" className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_10px_28px_-14px_rgba(0,0,0,0.22)] dark:bg-neutral-900 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/soham.jpg" alt="" className="size-10 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  <span className="size-2 rounded-full bg-emerald-500" /> {profile.status}
                </p>
                <p className="text-sm text-muted-foreground">
                  {profile.currentRole.title} @ {profile.currentRole.company}
                </p>
              </div>
              <p className="shrink-0 font-mono text-sm tabular-nums">
                <LocalTime />
              </p>
            </div>
            <ul className="mt-4 space-y-2 border-t border-edge pt-4 text-[15px]">
              {profile.now.items.map((n) => (
                <li key={n} className="flex gap-2">
                  <span aria-hidden="true" className="text-muted-foreground">→</span>
                  {n}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Based in {profile.location} · updated {profile.now.updated}
          </p>
        </Row>

        <Row label="Experience">
          <ol className="space-y-9">
            {experience.flatMap((e) =>
              e.positions.map((pos) => (
                <Entry
                  key={e.company + pos.title}
                  logo={e.logo}
                  name={e.company}
                  when={months(pos.period).range}
                  role={pos.title}
                  meta={[months(pos.period).length, pos.type, e.location].filter(Boolean).join(" · ")}
                  notes={pos.bullets.slice(0, 3).map(lead)}
                />
              )),
            )}
          </ol>
        </Row>

        <Row label="Education">
          <ol className="space-y-9">
            {educationList.map((ed) => (
              <Entry key={ed.school} name={ed.school} when={years(ed.period)} role={ed.degree} />
            ))}
          </ol>
        </Row>

        <Row id="toolkit" label="Toolkit" count={`${techStack.reduce((n, g) => n + g.items.length, 0)} items`}>
          <div className="space-y-5">
            {techStack.map((g) => (
              <div key={g.group} data-layer={g.group}>
                <p className="text-sm text-muted-foreground">{g.group}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {g.items.map((t) => (
                    <li key={t} className="flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-sm">
                      <TechIcon name={t} className="size-3.5 text-foreground/70" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Row>

        <Row label="Open source">
          <ol className="space-y-7">
            {openSource.map((o) => (
              <li key={o.title} data-layer={o.title}>
                <a href={o.href} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="flex items-center gap-3">
                    <span className="font-medium group-hover:underline">{o.title}</span>
                    <Leader />
                    <span className="text-sm tabular-nums">{o.year}</span>
                  </span>
                  <span className="block text-muted-foreground">{o.note}</span>
                  <span className="mt-2 block text-sm text-muted-foreground">{o.description}</span>
                </a>
              </li>
            ))}
          </ol>
        </Row>

        <Row label="Recognition" count={`${wins.length}× winner`}>
          <ol className="space-y-4">
            {wins.map((a) => (
              <li key={a.title} data-layer={a.title} className="flex items-center gap-3">
                <span>{a.title.replace(/^Winner — /, "")}</span>
                <Leader />
                <span className="shrink-0 text-sm text-muted-foreground">{a.org}</span>
              </li>
            ))}
          </ol>
          <Link href="/awards" className="mt-5 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
            All awards and {certifications.length} certificates <ArrowUpRight className="size-3.5" />
          </Link>
        </Row>

        <Row label="Published">
          <ul className="grid gap-2 sm:grid-cols-2">
            {profile.registries.map((r) => (
              <li key={r.label}>
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-layer={r.label}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-edge transition-colors hover:bg-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.logo} alt="" className="size-5 object-contain" />
                  <span className="text-sm font-medium">{r.label}</span>
                  <ArrowUpRight className="ml-auto size-3.5 text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </Row>
      </main>
      <StudioFooter />
    </>
  );
}

function Row({ id, label, count, children }: { id?: string; label: string; count?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={label} className="scroll-mt-10 grid gap-4 border-t border-edge py-12 first-of-type:mt-16 md:grid-cols-[10rem_1fr] md:gap-8">
      <div>
        <h2 className="text-[15px] font-medium">{label}</h2>
        {count && <p className="mt-0.5 text-sm text-muted-foreground">{count}</p>}
      </div>
      <div className="min-w-0 max-w-[30rem]">{children}</div>
    </section>
  );
}

function Leader() {
  return <span aria-hidden="true" className="h-0 min-w-6 flex-1 border-t border-dotted border-muted-foreground/40" />;
}

function Entry({ logo, name, when, role, meta, notes }: { logo?: string; name: string; when: string; role: string; meta?: string; notes?: string[] }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <li data-layer={name} className="grid grid-cols-[1.75rem_1fr] gap-x-3">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="mt-0.5 size-7 rounded-md bg-white object-contain p-0.5 ring-1 ring-black/5" />
      ) : (
        <span aria-hidden="true" className="mt-0.5 grid size-7 place-items-center rounded-md bg-foreground text-[10px] font-bold text-background">
          {initials}
        </span>
      )}
      <div className="min-w-0">
        <p className="flex items-center gap-3">
          <span className="font-medium">{name}</span>
          <Leader />
          <span className="shrink-0 text-sm tabular-nums">{when}</span>
        </p>
        <p className="text-muted-foreground">{role}</p>
        {meta && <p className="text-sm text-muted-foreground/80">{meta}</p>}
        {notes && notes.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
            {notes.map((n) => (
              <li key={n} className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-muted-foreground/40">
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
