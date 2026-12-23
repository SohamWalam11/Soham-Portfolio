import { PostLayout } from "@/components/post-layout";
import { Demo } from "@/components/demos";
import { A, Code, H2, Ol, P, Ul } from "@/components/prose";

export const metadata = { title: "Shipping a 1.3 KB learned fix ranker inside a Rust binary" };

export default function Page() {
  return (
    <PostLayout slug="fix-ranker-in-a-rust-binary">
      <P>
        ROSFix is a static-analysis and auto-remediation CLI for ROS 2. It has 139 rules spread across 23 agents, and many of those rules can suggest more
        than one fix. Picking the right one matters: a wrong fix is worse than no fix.
      </P>

      <H2>The problem</H2>
      <P>
        Take a parameter file that sets <Code>max_lin_vel</Code>, where the node actually declares <Code>max_linear_velocity</Code>, <Code>max_accel</Code> and{" "}
        <Code>wheel_radius</Code>. There&apos;s a small, closed set of valid answers, but no obvious one. Edit distance and word overlap, which pick the
        candidate whose text looks most like the mistake, chose the right fix 54.1% of the time. On abbreviations like <Code>ctrl_freq</Code> or{" "}
        <Code>goal_tol</Code> they often have no suggestion at all.
      </P>

      <H2>Four steps, in order</H2>
      <P>
        With <Code>--assist</Code>, ROSFix tries to pick one of the valid values for each finding:
      </P>
      <Ol>
        <li>a deterministic template, when the agent already knows the answer;</li>
        <li>
          lexical ranking: edit distance and word overlap, with common ROS abbreviations expanded (<Code>vel</Code>, <Code>accel</Code>, <Code>freq</Code>,{" "}
          <Code>tol</Code>, <Code>cmd</Code>, <Code>ctrl</Code> and others);
        </li>
        <li>a learned ranker that re-scores the lexical candidates;</li>
        <li>no choice at all, only the explanation, when no candidate clearly wins.</li>
      </Ol>
      <P>
        A candidate is picked only if its probability is at least 0.5 and at least 0.2 above the runner-up. The ranker can only choose among real options; it
        never writes text of its own.
      </P>

      <H2>The ranker</H2>
      <P>
        The learned ranker computes 16 string features for each candidate and scores them with a very small neural network: 16 inputs, 16 hidden units and
        one output, 321 numbers in all including the input normalisation. The weights are compiled into the binary, so there are no model files, no ML
        runtime, no GPU and no network access, and scoring a finding takes microseconds. The weights are also published on{" "}
        <A href="https://huggingface.co/SohamW11/rosfix-assist">Hugging Face</A>.
      </P>
      <P>
        It was trained on misspellings of real parameter names taken from ROSFix&apos;s knowledge packs. Some training cases leave the right answer out on
        purpose, so the model learns to abstain instead of guessing.
      </P>

      <H2>Results</H2>
      <Ul>
        <li>69.5% accuracy, against 54.1% for lexical matching.</li>
        <li>4× fewer wrong picks.</li>
      </Ul>
      <P>
        On the abbreviations that lexical matching couldn&apos;t place, it picked <Code>max_linear_velocity</Code> for <Code>max_lin_vel</Code> (86%
        confidence), <Code>controller_frequency</Code> for <Code>ctrl_freq</Code> (77%) and <Code>goal_tolerance</Code> for <Code>goal_tol</Code> (74%). Try
        those three yourself:
      </P>
      <Demo id="rosfix-ranker" />

      <H2>Verified, then reviewed</H2>
      <P>
        Every pick is re-checked like any other fix: it&apos;s applied in memory, the whole workspace is re-analysed, and it&apos;s kept only if its finding
        disappears and no new error appears. Verification proves the finding goes away, not that the choice is what you meant, so assisted fixes are written
        to disk only with <Code>--accept-assist</Code>, after you&apos;ve reviewed the diff.
      </P>

      <H2>Why not a bigger model?</H2>
      <P>
        ROSFix can load larger optional models (int8 transformer encoders of 1.5 M to 23 M parameters). None has been released, because a tier must beat the
        built-in ranker in every fold of a name-disjoint cross-validation without making more wrong edits. The first trained one didn&apos;t: on its own it
        got 9 right with 25 wrong edits in one fold, where the built-in ranker got 738 right with 7 wrong; stacked on top of the built-in ranker it got 1,302
        right against 1,298, with the same 48 wrong edits. The training cases are synthetic, and their surrounding source code adds little beyond the names
        themselves, so the next step is training data with real context.
      </P>
    </PostLayout>
  );
}
