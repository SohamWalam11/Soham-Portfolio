import Link from "next/link";
import { CopyEmail, LocalTime } from "@/components/home/bits";
import { profile, projects } from "@/data/profile";

/** Projects in the order the home page lists them (also used for "next project" links). */
export const WORK = ["jree", "rosfix", "hostbound", "meridian", "veritas", "ros2-agentic-robot"]
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined);

const NAV = [
  { href: "/#work", label: "Work" },
  { href: "/#process", label: "Process" },
  { href: "/#open-source", label: "Open source" },
  { href: "#contact", label: "Contact" },
];

/** Sticky top bar shared by the home page and project pages. */
export function HomeHeader() {
  return (
    <header className="sticky top-0 z-40 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-5 py-3 sm:px-8">
        <Link href="/" aria-label="Home" className="flex shrink-0 items-center gap-1">
          <span className="size-3.5 bg-k-blue" />
          <span className="size-3.5 rounded-full bg-k-red" />
          <span className="h-3.5 w-7 rounded-t-full bg-k-yellow" />
          <span className="size-3.5 rounded-full bg-ink" />
        </Link>
        <p className="hidden text-sm md:block">
          {profile.name} <span className="text-ink/50">— AI engineer</span>
        </p>
        <p className="hidden text-sm lg:block">
          {profile.location} <span className="text-ink/50">— <LocalTime /></span>
        </p>
        <nav aria-label="Sections" className="chunky ml-auto hidden rounded-full bg-white px-2 py-1 md:block">
          <ul className="flex text-sm font-semibold">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="block rounded-full px-3 py-1.5 hover:bg-ink/5">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact" className="ml-auto text-sm font-semibold underline-offset-4 hover:underline md:hidden">
          Contact
        </a>
        <Link href="/overview" className="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
          Full site ↗
        </Link>
      </div>
    </header>
  );
}

/** Black contact footer shared by the home page and project pages. */
export function HomeFooter({ line1 = "Let's build", line2 = "something real." }: { line1?: string; line2?: string }) {
  return (
    <footer id="contact" className="bg-ink px-5 pt-24 pb-8 text-paper sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <p className="text-sm text-paper/50">(Contact)</p>
        <h2 className="mt-2 leading-[0.88] tracking-[-0.045em]">
          <span className="block font-grotesk text-[clamp(56px,11vw,184px)] font-medium">{line1}</span>
          <span className="block text-right font-serif text-[clamp(56px,11vw,184px)] italic">{line2}</span>
        </h2>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 text-ink">
          <CopyEmail email={profile.email} />
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-paper">
            {[
              { label: "GitHub", href: profile.github },
              { label: "LinkedIn", href: profile.linkedin },
              { label: "dev.to", href: profile.devto },
              { label: "Resume", href: profile.resume },
            ].map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-16 flex justify-between border-t border-paper/15 pt-5 text-sm text-paper/50">
          <span>
            {profile.location} — <LocalTime />
          </span>
          <span>
            ©{new Date().getFullYear()} {profile.name}
          </span>
        </p>
      </div>
    </footer>
  );
}

/** Chunky pill used for inline highlights in big statements. */
export function Pill({ children, className }: { children: React.ReactNode; className: string }) {
  return <span className={`chunky inline-block rotate-[-1.5deg] rounded-full px-[0.35em] leading-[1.05] ${className}`}>{children}</span>;
}
