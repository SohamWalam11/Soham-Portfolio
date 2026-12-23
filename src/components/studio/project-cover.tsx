import type { Project } from "@/data/profile";

// Each project's cover: its own gradient, a faint dot grid, a soft glare and the name as a wordmark.
const PALETTE: Record<string, [string, string]> = {
  jree: ["#1438ff", "#7fb0ff"],
  rosfix: ["#e0331b", "#ffa26b"],
  hostbound: ["#4c1d95", "#b39dff"],
  meridian: ["#0b5e58", "#62e3cf"],
  veritas: ["#07132e", "#3557b7"],
  "ros2-agentic-robot": ["#103d24", "#58d68d"],
};

export function ProjectCover({ project, size = "lg" }: { project: Project; size?: "lg" | "sm" }) {
  const [from, to] = PALETTE[project.slug] ?? ["#27272a", "#a1a1aa"];
  const short = project.title.length > 12 ? project.title.split(" ")[0] : project.title;
  return (
    <div
      className="@container relative isolate flex size-full items-center justify-center overflow-hidden text-white"
      style={{ background: `radial-gradient(120% 90% at 85% 10%, ${to} 0%, transparent 55%), linear-gradient(160deg, ${from}, ${from} 40%, ${to})` }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-25"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1.2px)", backgroundSize: size === "lg" ? "18px 18px" : "8px 8px" }}
      />
      <div aria-hidden="true" className="absolute -bottom-1/3 -left-1/4 -z-10 size-3/4 rounded-full bg-white/15 blur-3xl" />
      {size === "lg" ? (
        <>
          <span className="font-sans text-[clamp(28px,13cqw,96px)] leading-none font-semibold tracking-[-0.05em] drop-shadow-[0_6px_24px_rgba(0,0,0,0.25)]">{short}</span>
          {project.featured && (
            <span className="absolute bottom-[5cqw] left-[5cqw] rounded-full bg-white/15 px-3 py-1 text-[clamp(11px,2.2cqw,14px)] font-medium backdrop-blur-md ring-1 ring-white/25">
              <b className="font-semibold">{project.featured.value}</b> {project.featured.label}
            </span>
          )}
        </>
      ) : (
        <span className="font-sans text-[40cqw] leading-none font-bold tracking-[-0.06em]">{short[0]}</span>
      )}
    </div>
  );
}
