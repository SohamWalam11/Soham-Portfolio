import {
  About,
  FeaturedWork,
  GitHubSection,
  NowSection,
  Overview,
  ReposSection,
  Socials,
  BentoSection,
  TechStack,
} from "@/components/sections";
import { FeedbackForm } from "@/components/feedback-form";
import { Section, Separator } from "@/components/ui";

// The feedback form appears once Gmail delivery is configured (see app/api/feedback/route.ts).
const feedbackEnabled = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

export default function OverviewPage() {
  return (
    <>
      {/* On xl screens the sidebar shows profile, links and Now, so these are hidden here. */}
      <div className="xl:hidden">
        <Overview />
        <Separator />
        <Socials />
        <Separator />
      </div>
      <BentoSection />
      <Separator />
      <FeaturedWork />
      <Separator />
      <About />
      <Separator />
      <div className="xl:hidden">
        <NowSection />
        <Separator />
      </div>
      <TechStack />
      <Separator />
      <ReposSection />
      <Separator />
      <GitHubSection />
      {feedbackEnabled && (
        <>
          <Separator />
          <Section id="feedback" title="Feedback">
            <FeedbackForm />
          </Section>
        </>
      )}
    </>
  );
}
