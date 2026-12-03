import { CompareSlider } from "@/components/compare-slider";
import { rosfixDemo } from "@/data/rosfix-demo";

/** The params file before and after ROSFix's verified fixes, built from the recorded diff. */
export function RosfixCompare() {
  const file = rosfixDemo.files.find((f) => f.path.endsWith("params.yaml"))!;
  const removed = rosfixDemo.diff.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("---")).map((l) => l.slice(1));
  const added = rosfixDemo.diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
  let fixed: string = file.content;
  removed.forEach((line, i) => (fixed = fixed.replace(line, added[i] ?? line)));
  const changed = new Set(added);
  const broken = new Set(removed);

  const pane = (text: string, mark: Set<string>, tone: string) => (
    <pre className="overflow-x-auto bg-background p-3 font-mono text-[12.5px] leading-5">
      {text.trimEnd().split("\n").map((l, i) => (
        <span key={i} className={`block ${mark.has(l) ? tone : ""}`}>
          {l || " "}
        </span>
      ))}
    </pre>
  );

  return (
    <div className="space-y-2">
      <CompareSlider
        beforeLabel="params.yaml (original)"
        afterLabel="after rosfix fix"
        before={pane(file.content, broken, "bg-red-500/10 text-red-600 dark:text-red-400")}
        after={pane(fixed, changed, "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400")}
      />
      <p className="font-mono text-[11px] text-muted-foreground">Drag the divider. Built from the recorded diff of `rosfix fix` ({rosfixDemo.recordedWith}).</p>
    </div>
  );
}
