"use client";

import Link from "next/link";
import { useState } from "react";
import { TechIcon } from "@/components/tech-icon";

export type SkillUse = { label: string; href: string };

/** Stack chips; clicking one lists the roles and projects on this site that used it. */
export function SkillExplorer({ groups, uses }: { groups: { group: string; items: string[] }[]; uses: Record<string, SkillUse[]> }) {
  const [selected, setSelected] = useState<string | null>(null);
  const found = selected ? uses[selected] ?? [] : [];

  return (
    <div>
      <div className="divide-y">
        {groups.map((g) => (
          <div key={g.group} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-baseline">
            <h3 className="w-40 shrink-0 font-mono text-xs tracking-wide text-muted-foreground uppercase">{g.group}</h3>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((t) => {
                const active = selected === t;
                const dim = selected && !active;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(active ? null : t)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-xs transition-all ${active ? "border-foreground bg-foreground text-background" : "bg-muted/50 text-muted-foreground hover:text-foreground"} ${dim ? "opacity-50" : ""}`}
                  >
                    <TechIcon name={t} />
                    {t}
                    {(uses[t]?.length ?? 0) > 0 && !active && <span className="text-[10px] text-muted-foreground/70">{uses[t].length}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t p-4" aria-live="polite">
        {!selected ? (
          <p className="text-sm text-muted-foreground">Click a skill to see where it was used.</p>
        ) : found.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{selected}</span> isn&apos;t linked to a role or project on this site yet.
          </p>
        ) : (
          <div>
            <p className="text-sm">
              <span className="font-medium">{selected}</span> <span className="text-muted-foreground">was used in:</span>
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {found.map((u) => (
                <li key={u.label}>
                  <Link href={u.href} className="inline-flex rounded-md border px-2 py-1 text-xs hover:bg-muted">
                    {u.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
