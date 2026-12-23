import {
  About,
  FeaturedWork,
  GitHubSection,
  HiringStrip,
  NowSection,
  Overview,
  ReposSection,
  Socials,
  BentoSection,
  TechStack,
  TestimonialsSection,
  TryItSection,
  WhatIBuild,
} from "@/components/sections";
import { testimonials } from "@/data/profile";
import { FeedbackForm } from "@/components/feedback-form";
import { PublishedSection } from "@/components/published";
import { Suspense } from "react";
import { Section, SectionSkeleton, Separator, Skeleton } from "@/components/ui";

// The feedback form appears once Gmail delivery is configured (see app/api/feedback/route.ts).
const feedbackEnabled = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

export default function OverviewPage() {
  return (
    <>
      <WhatIBuild />
      <Separator />
      <HiringStrip />
      <Separator />
      {/* On xl screens the sidebar shows profile, links and Now, so these are hidden here. */}
      <div className="xl:hidden">
        <Overview />
        <Separator />
        <Socials />
        <Separator />
      </div>
      <Suspense fallback={<div className="grid gap-px bg-edge p-px sm:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="bg-background p-4"><Skeleton className="h-20" /></div>)}</div>}>
        <BentoSection />
      </Suspense>
      <Separator />
      <FeaturedWork />
      <Separator />
      <Suspense fallback={<SectionSkeleton title="Published" rows={4} />}>
        <PublishedSection />
      </Suspense>
      <Separator />
      <TryItSection />
      <Separator />
      <About />
      <Separator />
      {testimonials.length > 0 && (
        <>
          <TestimonialsSection />
          <Separator />
        </>
      )}
      <div className="xl:hidden">
        <NowSection />
        <Separator />
      </div>
      <TechStack />
      <Separator />
      <Suspense fallback={<SectionSkeleton title="Repositories" rows={4} />}>
        <ReposSection />
      </Suspense>
      <Separator />
      <Suspense fallback={<SectionSkeleton title="GitHub" rows={2} />}>
        <GitHubSection />
      </Suspense>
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
