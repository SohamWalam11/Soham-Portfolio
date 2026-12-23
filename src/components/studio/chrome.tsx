import Link from "next/link";
import { FileText, Mail, PenLine } from "lucide-react";
import { LocalTime } from "@/components/home/bits";
import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { profile, projects } from "@/data/profile";

/** Every project, in the order the works grid shows them (also used for "next case study"). */
const ORDER = ["jree", "rosfix", "hostbound", "meridian", "veritas", "ros2-agentic-robot"];
export const WORK = [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));
function rank(slug: string) {
  const i = ORDER.indexOf(slug);
  return i === -1 ? ORDER.length : i;
}

const LINKS = [
  { label: "GitHub", href: profile.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: profile.linkedin, Icon: LinkedInIcon },
  { label: "dev.to", href: profile.devto, Icon: PenLine },
  { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
  { label: "Resume", href: profile.resume, Icon: FileText },
];

/** Quiet footer: name, links, local time and the way into the full site. Leaves room for the dock. */
export function StudioFooter() {
  return (
    <footer id="contact" className="mx-auto mt-32 max-w-5xl px-5 pb-32">
      <div className="flex flex-wrap items-center justify-between gap-6 border-t border-edge pt-8">
        <div>
          <p className="font-medium">{profile.name}</p>
          <p className="text-sm text-muted-foreground">
            {profile.location} · <LocalTime />
          </p>
        </div>
        <ul className="flex items-center gap-1">
          {LINKS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {profile.name} · Built with Next.js, tested by agents.
        </p>
        <nav aria-label="More" className="flex gap-4">
          {[
            { href: "/works#published", label: "Published" },
            { href: "/awards", label: "Awards" },
            { href: "/writing", label: "Writing" },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="font-medium text-foreground underline-offset-4 hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
