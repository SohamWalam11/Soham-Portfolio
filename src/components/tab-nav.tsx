"use client";

import { Award, Briefcase, FolderGit2, House, PenLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

const TABS = [
  { href: "/overview", label: "Overview", icon: House },
  { href: "/experience", label: "Experience", icon: Briefcase },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/awards", label: "Awards", icon: Award },
  { href: "/writing", label: "Writing", icon: PenLine },
];

// Sub-pages (e.g. /projects/rosfix) keep their parent tab active.
const isActive = (href: string, pathname: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

/** Top tabs (sm and up). The underline is one shared view-transition element, so it slides between tabs. */
export function TabNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections" className="sticky top-12 z-40 hidden border-b bg-background/80 backdrop-blur sm:block print:hidden">
      <ul className="flex overflow-x-auto">
        {TABS.map((tab) => {
          const active = isActive(tab.href, pathname);
          return (
            <li key={tab.href} className="flex-1 border-r last:border-r-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative block px-4 py-2.5 text-center text-sm whitespace-nowrap transition-colors ${
                  active ? "font-medium text-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                {tab.label}
                {active && (
                  <ViewTransition name="tab-underline">
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />
                  </ViewTransition>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Bottom tab bar on phones, where a top bar is hard to reach with a thumb. */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden print:hidden">
      <ul className="grid grid-cols-5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href, pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] ${active ? "font-medium text-foreground" : "text-muted-foreground"}`}
              >
                <Icon className={`size-5 ${active ? "text-accent" : ""}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
