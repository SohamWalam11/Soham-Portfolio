import Link from "next/link";
import { ProjectCover } from "@/components/studio/project-cover";
import type { Project } from "@/data/profile";

/** Two-column grid of project cards: cover, name, kind and stack, year. */
export function WorkGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link href={`/projects/${p.slug}`} data-layer={p.title} className="work-card group block">
            <div className="aspect-[16/10] overflow-hidden rounded-[16px]">
              <div className="size-full transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.035]">
                <ProjectCover project={p} />
              </div>
            </div>
            <div className="flex items-start justify-between gap-4 px-2 pt-3 pb-1.5">
              <div className="min-w-0">
                <p className="font-medium">{p.title}</p>
                <p className="truncate text-sm text-muted-foreground">{[p.kind, ...p.stack.slice(0, 2)].join(" · ")}</p>
              </div>
              <p className="shrink-0 pt-0.5 text-sm text-muted-foreground tabular-nums">{p.year}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
