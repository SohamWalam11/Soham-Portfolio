import { PostLayout } from "@/components/post-layout";
import { Demo } from "@/components/demos";
import { H2, P, Quote } from "@/components/prose";

export const metadata = { title: "What proctoring exams in real colleges taught me" };

export default function Page() {
  return (
    <PostLayout slug="proctoring-lessons">
      <P>
        At EduBridge Learning I worked on JREE, a job-readiness platform that runs proctored exams and AI interviews for college students. Demos run on good
        laptops with fast internet. Real exams don&apos;t.
      </P>

      <H2>Microphones are not all the same</H2>
      <P>A single noise threshold flagged some students constantly and missed others. We moved to per-microphone noise thresholds.</P>
      <Demo id="jree-noise" />
      <Quote>TODO: explain how a threshold is calibrated for each microphone.</Quote>

      <H2>Power cuts happen mid-exam</H2>
      <P>We built power-cut exam recovery, so a student who loses power can resume instead of starting over.</P>
      <Demo id="jree-power-cut" />
      <Quote>TODO: describe what state is saved and how a resumed exam stays fair.</Quote>

      <H2>Uploading interview video on weak networks</H2>
      <P>Interview video is uploaded to S3 in 30-second chunks rather than as one large file at the end.</P>

      <H2>Keeping exams honest</H2>
      <P>
        Integrity comes from several layers together: rule-based certification, proctoring signals, voice and identity gates, AI-tool guards and a locked
        desktop exam application.
      </P>
      <Quote>TODO: add one story where a layer caught something the others missed.</Quote>
    </PostLayout>
  );
}
