import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StudioFooter, WORK } from "@/components/studio/chrome";
import { FloatingObjects } from "@/components/studio/objects";
import { WorkGrid } from "@/components/studio/work-grid";
import { postHref, visiblePosts } from "@/data/posts";
import { awards, experience, profile, projects } from "@/data/profile";

const city = profile.location.split(",")[0];
const current = experience.find((e) => e.current) ?? experience[0];
const jree = projects.find((p) => p.slug === "jree");
const examined = jree?.highlights?.find((h) => h.label === "students examined")?.value ?? "4,528";
const wins = awards.filter((a) => a.category === "win").length;

// Headline numbers under the works grid, each pointing at the project it comes from.
const PROOF = [
  { value: examined, label: "students examined on JREE", href: "/projects/jree" },
  { value: projects.find((p) => p.slug === "rosfix")?.featured?.value ?? "161/161", label: "injected faults caught by ROSFix", href: "/projects/rosfix" },
  { value: projects.find((p) => p.slug === "hostbound")?.featured?.value ?? "22/22", label: "hostile guests contained by HostBound", href: "/projects/hostbound" },
  { value: `${wins}×`, label: "hackathon winner", href: "/awards" },
];

export default function Home() {
  return (
    <>
    <main id="main">
      {/* ---------- Hero ---------- */}
      <section aria-labelledby="hero-title" className="relative flex min-h-svh items-center justify-center overflow-hidden px-5 pt-20 pb-28">
        <FloatingObjects />
        <div className="relative w-full max-w-[23rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/soham.jpg"
            alt={profile.name}
            data-layer="Avatar"
            width={72}
            height={72}
            className="studio-in size-[72px] rounded-full bg-muted object-cover ring-1 ring-black/5"
            style={{ "--d": 0 } as React.CSSProperties}
          />
          <h1 id="hero-title" className="studio-in mt-6 text-[26px] leading-tight tracking-[-0.02em]" style={{ "--d": 1 } as React.CSSProperties}>
            I&apos;m{" "}
            <span data-layer="Name" className="name-frame relative inline-block px-1.5 py-0.5">
              {profile.name}
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </span>
          </h1>
          <p className="studio-in mt-3 flex items-center gap-2 text-sm" style={{ "--d": 2 } as React.CSSProperties}>
            Currently at
            <span data-layer="Company" className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_16px_-8px_rgba(0,0,0,0.2)] ring-1 ring-black/5 dark:bg-neutral-800 dark:ring-white/10">
              {current.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={current.logo} alt="" className="h-5 w-auto rounded bg-white p-0.5" />
              )}
              {current.company}
            </span>
          </p>
          <p data-layer="Headline" className="studio-in mt-8 text-[22px] leading-[1.25] font-medium tracking-[-0.015em]" style={{ "--d": 3 } as React.CSSProperties}>
            I build AI systems and ship them to real users.
          </p>
          <div className="studio-in mt-4 space-y-4 text-[16px] leading-relaxed text-muted-foreground" style={{ "--d": 4 } as React.CSSProperties}>
            <p data-layer="Intro">
              Full-stack AI engineer in {city}, in my final year at{" "}
              <abbr title="Dwarkadas J. Sanghvi College of Engineering" className="cursor-help no-underline decoration-dotted decoration-from-font underline-offset-4 [text-decoration-line:underline]">
                DJSCE
              </abbr>
              .
            </p>
            <p data-layer="What I do">I build RAG backends, proctored exam platforms, multi-agent workspaces and Rust tooling for robots, end to end.</p>
          </div>
          <div className="studio-in mt-8 flex flex-wrap gap-3" style={{ "--d": 5 } as React.CSSProperties}>
            <a href={`mailto:${profile.email}`} data-layer="Button · Contact" className="btn-soft">
              Get in touch
            </a>
            <a href="#works" data-layer="Button · Works" className="btn-blue">
              Works
            </a>
          </div>
          <p className="studio-in mt-3 hidden text-xs text-muted-foreground sm:block" style={{ "--d": 6 } as React.CSSProperties}>
            Press <kbd className="rounded-md bg-muted px-1.5 py-0.5 font-sans font-medium text-foreground">C</kbd> to leave me a comment anywhere
          </p>
        </div>
      </section>

      {/* ---------- Works ---------- */}
      <section id="works" aria-labelledby="works-title" className="mx-auto max-w-5xl scroll-mt-8 px-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="works-title" className="text-[22px] font-medium tracking-[-0.015em]">
            Selected work
          </h2>
          <Link href="/works" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-6">
          <WorkGrid projects={WORK.slice(0, 4)} />
        </div>
        <Link href="/works" className="mt-6 inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
          All {WORK.length} projects, published packages and hackathon builds <ArrowUpRight className="size-4" />
        </Link>
      </section>

      {/* ---------- Proof ---------- */}
      <section aria-label="In numbers" className="mx-auto mt-24 max-w-5xl px-5">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-edge pt-10 md:grid-cols-4">
          {PROOF.map((s) => (
            <li key={s.label}>
              <Link href={s.href} data-layer={s.label} className="group block">
                <p className="text-[clamp(34px,4.4vw,48px)] leading-none font-semibold tracking-[-0.04em] tabular-nums">{s.value}</p>
                <p className="mt-2 text-sm text-muted-foreground group-hover:text-foreground">
                  {s.label} <ArrowUpRight className="inline size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Writing ---------- */}
      <section aria-labelledby="writing-title" className="mx-auto mt-24 max-w-5xl px-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="writing-title" className="text-[22px] font-medium tracking-[-0.015em]">
            Writing
          </h2>
          <Link href="/writing" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            View all
          </Link>
        </div>
        <ul className="mt-4 divide-y divide-edge border-y border-edge">
          {visiblePosts()
            .slice(0, 3)
            .map((p) => (
              <li key={p.slug}>
                <Link href={postHref(p)} data-layer={p.title} className="group flex items-baseline justify-between gap-6 py-4">
                  <span>
                    <span className="font-medium group-hover:underline">{p.title}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{p.summary}</span>
                  </span>
                  <time dateTime={p.date} className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {new Date(p.date).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}
                  </time>
                </Link>
              </li>
            ))}
        </ul>
        <p className="mt-12 text-muted-foreground">
          More about me, what I&apos;m doing now and where I&apos;ve worked is on the{" "}
          <Link href="/about" className="font-medium text-foreground underline decoration-edge underline-offset-4 hover:decoration-foreground">
            about page
          </Link>
          .
        </p>
      </section>
    </main>
    <StudioFooter />
    </>
  );
}
