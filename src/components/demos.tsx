import { NoiseMeter, PowerCutDemo, ScoreBars } from "@/components/jree-demos";
import { HostileAudit } from "@/components/hostbound-demos";
import { RosfixCompare } from "@/components/rosfix-compare";
import { RosfixVscode } from "@/components/rosfix-vscode";
import { LaunchGraph, RankerQuiz, RosfixPlayground } from "@/components/rosfix-demos";
import type { DemoId } from "@/data/profile";

/** Interactive demos, shown on project pages (Project.demos) and embedded in posts with <Demo id="…" />. */
export const DEMOS: Record<DemoId, { title: string; intro: string; render: () => React.ReactNode }> = {
  "rosfix-compare": {
    title: "Before and after",
    intro: "The params file with ROSFix's two verified fixes applied: an integer that must be a double, and a misspelled parameter name.",
    render: () => <RosfixCompare />,
  },
  "rosfix-playground": {
    title: "Try it",
    intro: "A small ROS 2 workspace with four mistakes that fail silently. Run ROSFix, click a finding to jump to its line, then open the verified fixes.",
    render: () => <RosfixPlayground />,
  },
  "rosfix-vscode": {
    title: "In VS Code",
    intro: "The rosfix extension (VS Code Marketplace and Open VSX) runs the language server: findings as you type, the rule on hover, and quick fixes that are verified before they are written.",
    render: () => <RosfixVscode />,
  },
  "hostbound-audit": {
    title: "Run the hostile suite",
    intro: "The published comparison run: 22 attack guests against each embedder. Six of them attack the host side, and only HostBound contains them.",
    render: () => <HostileAudit />,
  },
  "rosfix-graph": {
    title: "Launch graph",
    intro: "The launch graph ROSFix resolves for that workspace. The dashed red link is the QoS mismatch: those messages are never delivered.",
    render: () => <LaunchGraph />,
  },
  "rosfix-ranker": {
    title: "Beat the fix ranker",
    intro: "Abbreviated parameter names that edit distance can't match. Guess what was meant, then see the learned ranker's pick.",
    render: () => <RankerQuiz />,
  },
  "jree-scorer": {
    title: "Our interview engine vs Gemini",
    intro: "JREE's own scoring engine against Gemini 3.6 Flash on the same answers (November 2026 benchmark), and how the engine improved during development.",
    render: () => (
      <div className="grid gap-3 sm:grid-cols-2">
        <ScoreBars
          title="Better answer ranked higher (109 pairs)"
          unit="%"
          total={100}
          bars={[
            { label: "JREE engine", score: 100, highlight: true },
            { label: "Gemini", score: 97 },
          ]}
        />
        <ScoreBars
          title="Voice delivery tests passed"
          total={10}
          bars={[
            { label: "JREE engine", score: 10, highlight: true },
            { label: "Gemini", score: 7 },
          ]}
        />
        <ScoreBars
          title="Time to score an answer"
          unit="s"
          total={18}
          note="Lower is better. JREE engine: under 0.5 s; Gemini: about 18 s, 36 s worst."
          bars={[
            { label: "JREE engine", score: 0.5, highlight: true },
            { label: "Gemini", score: 18 },
          ]}
        />
        <ScoreBars
          title="Designed-check passes during development"
          total={85}
          bars={[
            { label: "First version", score: 24 },
            { label: "Final version", score: 75, highlight: true },
          ]}
        />
      </div>
    ),
  },
  "jree-riya-eval": {
    title: "Riya retrieval eval",
    intro: "82 labelled questions drawn from 10,900 real user questions. Hybrid BM25 + MiniLM search against the earlier retrieval.",
    render: () => (
      <div className="grid gap-3 sm:grid-cols-2">
        <ScoreBars
          title="Recall@5"
          unit="%"
          total={100}
          bars={[
            { label: "Before", score: 91.5 },
            { label: "Hybrid BM25 + MiniLM", score: 96.3, highlight: true },
          ]}
        />
        <ScoreBars
          title="MRR@10"
          unit="raw"
          total={1}
          note="Prompt context was also cut by 95%."
          bars={[
            { label: "Before", score: 0.75 },
            { label: "Hybrid BM25 + MiniLM", score: 0.85, highlight: true },
          ]}
        />
      </div>
    ),
  },
  "jree-noise": {
    title: "Noise threshold",
    intro: "Why JREE calibrates a noise threshold for each microphone.",
    render: () => <NoiseMeter />,
  },
  "jree-power-cut": {
    title: "Power-cut recovery",
    intro: "A five-question demo exam that saves after every answer, like JREE does.",
    render: () => <PowerCutDemo />,
  },
};

/** One demo as a captioned figure, for embedding in writing. */
export function Demo({ id }: { id: DemoId }) {
  const d = DEMOS[id];
  return (
    <figure className="no-type not-prose my-6 space-y-3 rounded-lg border p-4">
      <figcaption>
        <span className="block text-sm font-semibold text-foreground">{d.title}</span>
        <span className="block text-sm text-muted-foreground">{d.intro}</span>
      </figcaption>
      {d.render()}
    </figure>
  );
}
