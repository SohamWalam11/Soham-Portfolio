import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { StudioFooter } from "@/components/studio/chrome";
import { awards, certifications, profile, type Award } from "@/data/profile";

export const metadata: Metadata = { title: `Awards — ${profile.name}`, description: "Hackathon wins, recognition and certificates." };

/** public/certs/<name>.(webp|png|jpg) if it exists, so a missing file never shows as a broken image. */
function certImage(name?: string) {
  if (!name) return null;
  for (const ext of ["webp", "png", "jpg"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", "certs", `${name}.${ext}`))) return `/certs/${name}.${ext}`;
  }
  return null;
}

const GROUPS: { key: Award["category"]; title: string }[] = [
  { key: "win", title: "Wins" },
  { key: "recognition", title: "Recognition" },
  { key: "ideathon", title: "Ideathons" },
];

export default function Awards() {
  const wins = awards.filter((a) => a.category === "win").length;
  return (
    <>
      <main id="main" className="mx-auto max-w-5xl px-5 pt-28">
        <header className="studio-in">
          <h1 data-layer="Title" className="text-[40px] leading-none font-medium tracking-[-0.035em]">
            Awards
          </h1>
          <p className="mt-3 text-[19px] text-muted-foreground">
            {wins}× hackathon winner, plus the certificates along the way.
          </p>
        </header>

        {GROUPS.map((g) => {
          const list = awards.filter((a) => a.category === g.key);
          return (
            <section key={g.key} aria-label={g.title} className="mt-16 grid gap-4 border-t border-edge pt-10 md:grid-cols-[10rem_1fr] md:gap-8">
              <div>
                <h2 className="text-[15px] font-medium">{g.title}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{list.length}</p>
              </div>
              <ul className="grid items-start gap-4 sm:grid-cols-2">
                {list.map((a) => {
                  const img = certImage(a.image);
                  return (
                    <li key={a.title} data-layer={a.title} className="overflow-hidden rounded-2xl ring-1 ring-edge">
                      {img && (
                        <a href={img} target="_blank" rel="noopener noreferrer" className="block aspect-[16/10] overflow-hidden bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img} alt={`${a.title} certificate`} loading="lazy" className="size-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
                        </a>
                      )}
                      <div className="p-4">
                        <p className="font-medium">{a.title}</p>
                        <p className="text-sm text-muted-foreground">{a.org}</p>
                        {a.story && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.story}</p>}
                        {a.proof && (
                          <a href={a.proof} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
                            {a.proof.includes("github.com") ? "Code on GitHub" : "Proof"} <ArrowUpRight className="size-3.5" />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <section aria-label="Certificates" className="mt-16 grid gap-4 border-t border-edge pt-10 md:grid-cols-[10rem_1fr] md:gap-8">
          <div>
            <h2 className="text-[15px] font-medium">Certificates</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{certifications.length}</p>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {certifications.map((c) => {
              const img = certImage(c.image);
              return (
                <li key={c.title + c.org} data-layer={c.title}>
                  <a
                    href={img ?? undefined}
                    target={img ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={`work-card flex h-full flex-col p-2! ${img ? "" : "pointer-events-none"}`}
                  >
                    <span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-muted">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="" loading="lazy" className="size-full object-cover" />
                      ) : c.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.logo} alt="" className="size-10 object-contain" />
                      ) : (
                        <span className="text-xs text-muted-foreground">No image</span>
                      )}
                    </span>
                    <span className="px-1.5 pt-2.5 pb-1 text-sm leading-snug font-medium">{c.title}</span>
                    <span className="px-1.5 pb-1 text-xs text-muted-foreground">{[c.org, c.date].filter(Boolean).join(" · ") || "—"}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <StudioFooter />
    </>
  );
}
