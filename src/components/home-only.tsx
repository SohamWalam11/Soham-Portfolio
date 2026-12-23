"use client";

import { usePathname } from "next/navigation";

/** Renders its children only on the overview page (for layout-level pieces like the cover). */
export function HomeOnly({ children }: { children: React.ReactNode }) {
  return usePathname() === "/overview" ? children : null;
}
