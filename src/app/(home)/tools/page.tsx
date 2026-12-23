import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/studio/brand";
import { StudioFooter } from "@/components/studio/chrome";
import { TechIcon } from "@/components/tech-icon";
import { ProjectCover } from "@/components/studio/project-cover";
import { TOOLS, usedIn } from "@/components/studio/tools";
import { profile, techStack } from "@/data/profile";

export const metadata: Metadata = { title: `Tools — ${profile.name}`, description: "The tools I ship with, and where I used each one." };

export default function Tools() {
  const named = new Set(TOOLS.map((t) => t.brand.name.toLowerCase()));
  return (
    <>
      <main id="main" className="mx-auto max-w-4xl px-5 pt-28">
        <header className="studio-in">
          <h1 data-layer="Title" className="text-[40px] leading-none font-medium tracking-[-0.035em]">
            Tools
          </h1>
          <p className="mt-3 text-[19px] text-muted-foreground">What I ship with, and where each one went to work.</p>
        </header>

        <ul className="mt-14 grid gap-3 sm:grid-cols-2">
          {TOOLS.map((t, i) => {
            const where = usedIn(t);
            return (
              <li
                key={t.brand.name}
                data-layer={t.brand.name}
                className="studio-in flex flex-col rounded-[22px] bg-muted p-5"
                style={{ "--d": Math.min(i, 8) } as React.CSSProperties}
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[24%] bg-white text-neutral-900 shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
                    <BrandMark brand={t.brand} className="size-[56%]" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-medium">{t.brand.name}</h2>
                    <p className="text-sm text-muted-foreground">{t.short}</p>
                  </div>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed">{t.how}</p>
                {(where.length > 0 || t.work?.length) && (
                  <ul aria-label={`Where I used ${t.brand.name}`} className="mt-4 flex flex-wrap gap-1.5 pt-1">
                    {where.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/projects/${p.slug}`}
                          className="flex items-center gap-1.5 rounded-full bg-background py-1 pr-2.5 pl-1 text-xs font-medium ring-1 ring-edge transition-colors hover:bg-foreground hover:text-background"
                        >
                          <span className="size-4 overflow-hidden rounded-full">
                            <ProjectCover project={p} size="sm" />
                          </span>
                          {p.title}
                        </Link>
                      </li>
                    ))}
                    {t.work?.map((w) => (
                      <li key={w}>
                        <Link href="/about" className="block rounded-full bg-background px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-edge transition-colors hover:text-foreground">
                          {w}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <section aria-label="Everything else" className="mt-20">
          <h2 className="text-[24px] leading-snug font-medium tracking-[-0.02em]">Everything else</h2>
          <div className="mt-6 space-y-5">
            {techStack.map((g) => {
              const rest = g.items.filter((x) => !named.has(x.toLowerCase()));
              return rest.length ? (
                <div key={g.group} data-layer={g.group}>
                  <p className="text-sm text-muted-foreground">{g.group}</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {rest.map((x) => (
                      <li key={x} className="flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-sm">
                        <TechIcon name={x} className="size-3.5 text-foreground/70" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
          </div>
        </section>
      </main>
      <StudioFooter />
    </>
  );
}
