import type { Metadata } from "next";
import { EducationSection, ExperienceSection, SkillsOverTime, TimelineSection } from "@/components/sections";
import { Separator } from "@/components/ui";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <>
      <ExperienceSection />
      <Separator />
      <TimelineSection />
      <Separator />
      <SkillsOverTime />
      <Separator />
      <EducationSection />
    </>
  );
}
