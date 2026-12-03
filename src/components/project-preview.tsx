import { rosfixDemo } from "@/data/rosfix-demo";
import { projects } from "@/data/profile";

/**
 * Hover preview for a featured project card (CSS only, no JS): lines appear one by one while the
 * card is hovered. ROSFix replays its real recorded output; projects with a flow show their steps.
 */
export function ProjectPreview({ slug }: { slug: string }) {
  const lines: { text: string; tone?: string }[] =
    slug === "rosfix"
      ? [
          { text: `$ ${rosfixDemo.command}`, tone: "text-emerald-400" },
          ...rosfixDemo.findings.map((f) => ({
            text: `${f.severity}[${f.rule}] ${f.message.replace(/`/g, "").slice(0, 52)}…`,
            tone: f.severity === "error" ? "text-red-400" : "text-amber-400",
          })),
          { text: rosfixDemo.summary.replace(/^rosfix: /, "").slice(0, 60), tone: "text-zinc-400" },
        ]
      : (projects.find((p) => p.slug === slug)?.flow?.steps ?? []).map((s, i) => ({ text: `${String(i + 1).padStart(2, "0")} → ${s.label}`, tone: "text-zinc-200" }));

  if (!lines.length) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-1 rounded-md border border-zinc-800 bg-zinc-950/95 p-2.5 font-mono text-[10px] leading-4 opacity-0 shadow-xl transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:block motion-reduce:transition-none"
    >
      {lines.map((l, i) => (
        <span
          key={i}
          className={`preview-line block truncate ${l.tone ?? ""}`}
          style={{ animationDelay: `${i * 260}ms` }}
        >
          {l.text}
        </span>
      ))}
    </span>
  );
}
