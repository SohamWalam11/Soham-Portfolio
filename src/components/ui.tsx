import { ChevronDown } from "lucide-react";
import { TechIcon } from "@/components/tech-icon";

export function Separator() {
  return <div className="stripes h-8 w-full border-y print:hidden" aria-hidden="true" />;
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id}>
      <h2 className="border-b px-4 py-2 text-3xl font-semibold tracking-tight">{title}</h2>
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
