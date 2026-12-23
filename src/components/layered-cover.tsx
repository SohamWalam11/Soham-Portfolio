import { Suspense } from "react";
import { AsciiPortrait } from "@/components/ascii-portrait";
import { HomeOnly } from "@/components/home-only";
import { TypedText } from "@/components/typed-text";
import { awards, profile, projects } from "@/data/profile";
import { getCrateStats, getPypiStats } from "@/lib/live";

/**
 * Home-page cover: the first name set huge and wide behind a living ASCII portrait, the last name typed
 * in mono in front, and a row of fact chips. Entrance animations are in globals.css (cover-*) and
 * switch off for reduced motion; the portrait is a client canvas (ascii-portrait.tsx).
 */
export function LayeredCover() {
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ").toLowerCase();
  return (
    <HomeOnly>
      {/* Fills the first screen: viewport minus header + ticker (4.875rem), the robot strip (6/7rem) and, on phones, the tab bar (4rem).
          --big is the first name's size: width-led, capped by height so short wide screens still fit. */}
      <section
        aria-label="Cover"
        className="cover-bg @container relative flex h-[max(26rem,calc(100svh-14.875rem))] flex-col overflow-hidden border-b [--big:min(17cqw,14svh)] sm:h-[max(28rem,calc(100svh-11.875rem))] sm:[--big:min(15cqw,24svh)] print:hidden"
      >
        <AsciiPortrait className="cover-rise absolute right-[-10cqw] bottom-0 z-[5] h-[78%] w-[62cqw] opacity-45 sm:right-[2cqw] sm:h-[96%] sm:w-[38cqw] sm:opacity-100" />
        {/* Name block in normal flow, centred in the space above the chips, so the lines can never overlap.
            The first name is not positioned, so the portrait (z-5) paints over it; the lines under it sit on top. */}
        <div className="flex min-h-0 flex-1 flex-col justify-center px-[4cqw] pt-4">
          <p aria-hidden="true" className="cover-big font-display text-[length:var(--big)] leading-[0.8] font-black tracking-[-0.03em] whitespace-nowrap">
            {first.toUpperCase()}
          </p>
          <p aria-hidden="true" className="relative z-10 mt-[calc(var(--big)*0.12)] ml-[0.4cqw] font-mono text-[length:calc(var(--big)*0.38)] leading-tight text-accent sm:text-[length:calc(var(--big)*0.24)]">
            <span className="cover-type">{last}</span>
            <span className="cover-cursor" />
          </p>
          <p className="relative z-10 mt-2 ml-[0.6cqw] text-xs text-muted-foreground sm:text-base">
            <TypedText text={`${profile.roles[0]} · ${profile.location.split(",")[0]}`} always delay={1500} speed={32} />
          </p>
        </div>
        <dl className="cover-chips relative z-10 flex flex-wrap gap-2 px-[4cqw] pb-4 text-xs sm:max-w-[60cqw] sm:pb-6">
          <Suspense fallback={<Facts downloads={null} />}>
            <LiveFacts />
          </Suspense>
        </dl>
      </section>
    </HomeOnly>
  );
}

async function LiveFacts() {
  const [crate, pypi] = await Promise.all([getCrateStats("rosfix"), getPypiStats("rosfix")]);
  const downloads = crate || pypi?.total != null ? (crate?.downloads ?? 0) + (pypi?.total ?? 0) : null;
  return <Facts downloads={downloads} />;
}

function Facts({ downloads }: { downloads: number | null }) {
  const examined = projects.find((p) => p.slug === "jree")?.highlights?.find((h) => h.label === "students examined")?.value;
  const wins = awards.filter((a) => a.category === "win").length;
  const rows = [
    ["based", profile.location],
    ["rosfix", downloads != null ? `${downloads.toLocaleString("en-US")} downloads` : "on crates.io + PyPI"],
    ...(examined ? [["jree", `${examined} students examined`]] : []),
    ["hackathons", `${wins}× winner`],
  ];
  return rows.map(([k, v]) => (
    <div key={k} className="flex items-baseline gap-1.5 rounded-full border bg-background/75 px-3 py-1 backdrop-blur-sm">
      <dt className="font-mono text-muted-foreground">{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  ));
}
