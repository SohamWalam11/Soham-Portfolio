"use client";

import { ArrowUpRight, Award, RotateCw } from "lucide-react";
import { useState } from "react";

export type AwardBack = { story?: string; repoName?: string; repoDescription?: string | null; language?: string | null; href?: string };

/** An award row that flips to show the project behind it, when there is one. */
export function AwardCard({ title, org, back }: { title: string; org: string; back?: AwardBack }) {
  const [flipped, setFlipped] = useState(false);
  const front = (
    <div className="flex w-full items-center gap-3">
      <Award className="size-4 shrink-0 text-muted-foreground" />
      <div className="flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{org}</p>
      </div>
      {back && (
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <RotateCw className="size-3" /> what we built
        </span>
      )}
    </div>
  );

  if (!back) return <div className="px-4 py-3">{front}</div>;

  return (
    <div className="[perspective:1000px]">
      <div className={`relative transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? "[transform:rotateX(180deg)]" : ""}`}>
        <button type="button" onClick={() => setFlipped(true)} aria-expanded={flipped} className="flex min-h-[4.5rem] w-full items-center px-4 py-3 text-left [backface-visibility:hidden] hover:bg-muted/50">
          {front}
        </button>
        <div className="absolute inset-0 flex items-center gap-3 bg-muted/60 px-4 py-2 [backface-visibility:hidden] [transform:rotateX(180deg)]">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-xs leading-snug" title={back.story || back.repoDescription || undefined}>
              {back.story || back.repoDescription || "Repository for this hackathon."}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              {back.repoName}
              {back.language && ` · ${back.language}`}
            </p>
          </div>
          {back.href && (
            <a href={back.href} target="_blank" rel="noopener noreferrer" tabIndex={flipped ? 0 : -1} className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium hover:underline">
              Code <ArrowUpRight className="size-3" />
            </a>
          )}
          <button type="button" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} aria-label="Flip back" className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-background">
            <RotateCw className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
