import type { Metadata } from "next";
import { AwardsSection, CertificationsSection } from "@/components/sections";
import { Separator } from "@/components/ui";

export const metadata: Metadata = { title: "Awards" };

export default function AwardsPage() {
  return (
    <>
      <AwardsSection />
      <Separator />
      <CertificationsSection />
    </>
  );
}
