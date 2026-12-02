"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Overview" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/awards", label: "Awards" },
  { href: "/writing", label: "Writing" },
];

export function TabNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections" className="sticky top-12 z-40 border-b bg-background/80 backdrop-blur print:hidden">
      <ul className="flex overflow-x-auto">
        {TABS.map((tab) => {
          // Sub-pages (e.g. /projects/rosfix) keep their parent tab active.
          const active = tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1 border-r last:border-r-0">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative block px-4 py-2.5 text-center text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "font-medium text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
