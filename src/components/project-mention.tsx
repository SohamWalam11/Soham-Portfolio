import Link from "next/link";
import { projects, type Project } from "@/data/profile";

/** A project name linking to its page, with a preview card on hover or keyboard focus (CSS only). */
function ProjectMention({ project: p, children }: { project: Project; children: React.ReactNode }) {
  return (
    <span className="group/mention relative inline-block">
      <Link href={`/projects/${p.slug}`} className="font-medium text-foreground underline decoration-dotted underline-offset-4">
        {children}
      </Link>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-40 mb-2 w-64 -translate-x-1/2 rounded-lg border bg-background p-3 text-left opacity-0 shadow-lg transition-opacity group-focus-within/mention:visible group-focus-within/mention:opacity-100 group-hover/mention:visible group-hover/mention:opacity-100"
      >
        <span className="block font-mono text-[10px] text-muted-foreground">{p.kind}</span>
        <span className="block text-sm font-semibold">{p.title}</span>
        <span className="mt-1 block text-xs leading-snug text-muted-foreground">{p.tagline}</span>
        {p.featured && (
          <span className="mt-2 block font-mono text-xs">
            <span className="font-semibold">{p.featured.value}</span> <span className="text-muted-foreground">{p.featured.label}</span>
          </span>
        )}
        <span className="mt-2 block font-mono text-[10px] text-muted-foreground">{p.stack.slice(0, 4).join(" · ")}</span>
      </span>
    </span>
  );
}

const byTitle = new Map(projects.map((p) => [p.title, p]));
const pattern = new RegExp(`\\b(${projects.map((p) => p.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "g");

/** Renders text with every project title turned into a ProjectMention. */
export function WithMentions({ text }: { text: string }) {
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) => {
        const p = byTitle.get(part);
        return p ? (
          <ProjectMention key={i} project={p}>
            {part}
          </ProjectMention>
        ) : (
          part
        );
      })}
    </>
  );
}
