import { ChevronDown } from "lucide-react";
import { TechIcon } from "@/components/tech-icon";
import { TypedText } from "@/components/typed-text";

export function Separator() {
  return <div className="stripes h-8 w-full border-y print:hidden" aria-hidden="true" />;
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id}>
      <h2 data-title={title} className="border-b px-4 py-2.5 text-2xl font-semibold tracking-tight">
        <TypedText text={title} />
      </h2>
      {children}
    </section>
  );
}

/** Tech tag; shows the matching logo when one is mapped in TechIcon. */
export function Tag({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
      <TechIcon name={children} />
      {children}
    </span>
  );
}

/** Native <details> disclosure with a rotating chevron; works without JS. */
export function Collapsible({
  summary,
  children,
  defaultOpen,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex cursor-pointer items-start gap-3 rounded-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-accent">
        <div className="min-w-0 flex-1">{summary}</div>
        <ChevronDown className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {children}
    </details>
  );
}

export function Bullets({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
      {items.map((item) => (
        <li key={item} className="relative pl-4 before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-edge">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Shimmering placeholder block (see .skeleton in globals.css). */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

/** Loading placeholder for a section whose data comes from a live API. */
export function SectionSkeleton({ title, rows = 3 }: { title: string; rows?: number }) {
  return (
    <Section id={`loading-${title.toLowerCase().replace(/\s+/g, "-")}`} title={title}>
      <div className="space-y-2 p-4" role="status" aria-label={`Loading ${title}`}>
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className={`h-4 ${i % 2 ? "w-2/3" : "w-full"}`} />
        ))}
      </div>
    </Section>
  );
}

/** Shown when a live data source can't be reached, instead of silently hiding the section. */
export function Unavailable({ what, href, linkLabel }: { what: string; href?: string; linkLabel?: string }) {
  return (
    <p className="p-4 text-sm text-muted-foreground">
      {what} unavailable right now.{" "}
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
          {linkLabel ?? "See the source"}
        </a>
      )}
    </p>
  );
}
