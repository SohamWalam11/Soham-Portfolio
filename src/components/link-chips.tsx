import { ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { profile } from "@/data/profile";

/** Logo for a project link, matched by label against the registry logos in profile.ts. */
function LinkLogo({ label }: { label: string }) {
  if (label === "GitHub") return <GitHubIcon className="size-3.5" />;
  const logo = profile.registries.find((r) => r.label === label)?.logo;
  if (!logo) return null;
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img src={logo} alt="" width={14} height={14} className="size-3.5 object-contain" />;
}

/** Project links as pill chips: logo, name and an external-link arrow. */
export function LinkChips({ links, className = "" }: { links: { label: string; href: string }[]; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted"
        >
          <LinkLogo label={l.label} />
          {l.label}
          <ArrowUpRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      ))}
    </div>
  );
}
