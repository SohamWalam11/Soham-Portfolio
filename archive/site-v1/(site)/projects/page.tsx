import type { Metadata } from "next";
import { OpenSourceSection, ProjectsSection } from "@/components/sections";
import { Separator } from "@/components/ui";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <>
      <ProjectsSection />
      <Separator />
      <OpenSourceSection />
    </>
  );
}
