"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/**
 * A thin reading-progress line under the header (all sizes) and, on very wide screens (2xl+),
 * an outline of the page's sections in the right margin that highlights where you are.
 */
export function SectionMap() {
  const pathname = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);
  // The outline waits until the full-bleed home cover has mostly scrolled away, so it never sits on it.
  const [pastCover, setPastCover] = useState(true);

  // Collect the current page's sections after each navigation.
  useEffect(() => {
    // Project pages have their own jump bar, so the margin outline would duplicate it.
    if (pathname.startsWith("/projects/")) {
      setItems([]);
      return;
    }
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    setItems(
      sections
        .map((s) => ({ id: s.id, label: s.querySelector("h2")?.dataset.title || s.querySelector("h2")?.textContent?.trim() || s.getAttribute("aria-label") || "" }))
        .filter((i) => i.label),
    );
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      const cover = document.querySelector('section[aria-label="Cover"]');
      setPastCover(!cover || cover.getBoundingClientRect().bottom < window.innerHeight * 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-12 z-[45] h-0.5 print:hidden" aria-hidden="true">
        <div className="h-full origin-left bg-foreground/70 transition-transform duration-150" style={{ transform: `scaleX(${progress})` }} />
      </div>
      {items.length > 1 && (
        <nav aria-label="On this page" className={`fixed top-1/3 right-6 z-30 hidden w-40 transition-opacity duration-300 2xl:block print:hidden ${pastCover ? "" : "pointer-events-none opacity-0"}`}
          inert={!pastCover}
        >
          <p className="mb-2 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">On this page</p>
          <ul className="space-y-1 border-l">
            {items.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  aria-current={active === i.id ? "location" : undefined}
                  className={`-ml-px block border-l py-0.5 pl-3 text-xs transition-colors ${active === i.id ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
