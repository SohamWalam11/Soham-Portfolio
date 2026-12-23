import { PostLayout } from "@/components/post-layout";
import { Demo } from "@/components/demos";
import { H2, P, Quote, Strong, Ul } from "@/components/prose";

export const metadata = { title: "An in-house interview scorer: as good as Gemini, 73× faster" };

export default function Page() {
  return (
    <PostLayout slug="interview-scorer">
      <P>
        JREE includes an AI interview: students answer on camera, and every answer is scored. In production that meant 4,340 answers across 215 interviews.
        We first scored them with Gemini.
      </P>

      <H2>An in-house scorer</H2>
      <P>
        I proposed a scorer that fuses all three signals from the interview: audio, text and camera. During development we tracked a set of designed checks;
        the scorer went from passing 24 of 85 to passing 75 of 85.
      </P>
      <Quote>TODO: describe the designed checks and how the three signals are combined.</Quote>

      <H2>Compared with Gemini</H2>
      <P>November 2026 benchmark, same answers for both scorers:</P>
      <Ul>
        <li>
          <Strong>Ranking:</Strong> it put the better answer higher in 100% of 109 pairs (Gemini 97%).
        </li>
        <li>
          <Strong>Speed:</Strong> under 0.5 s per answer instead of about 18 s.
        </li>
        <li>
          <Strong>Voice delivery:</Strong> it passed 10 of 10 voice tests, where Gemini passed 7.
        </li>
        <li>
          <Strong>Consistency:</Strong> the same answer always gets the same score; Gemini&apos;s varied by up to 40 points on voice.
        </li>
      </Ul>
      <Demo id="jree-scorer" />
      <Quote>TODO: explain how the ranking score was measured.</Quote>

      <H2>What I learned</H2>
      <Quote>TODO: add the lessons, and what is still hard.</Quote>
    </PostLayout>
  );
}
