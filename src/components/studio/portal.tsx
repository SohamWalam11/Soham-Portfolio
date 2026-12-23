"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";

const KEY = "portal-seen";

/**
 * Start screen on the home page, once per browser session: a dark room with a lit doorway.
 * Scroll, click, tap or press a key and the camera flies through the doorway; its light
 * becomes the page. A script in the layout hides it before first paint for returning visits.
 */
export function PortalIntro() {
  const pathname = usePathname();
  const [open, setOpen] = useState(pathname === "/");
  const root = useRef<HTMLDivElement>(null);
  const door = useRef<HTMLDivElement>(null);
  const going = useRef(false);

  const enter = useCallback(() => {
    if (going.current) return;
    going.current = true;
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    const el = root.current;
    const d = door.current;
    const done = () => {
      document.documentElement.classList.remove("portal-open");
      setOpen(false);
    };
    if (!el || !d || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.then(done);
      if (!el) done();
      return;
    }
    // Scale the doorway until its light covers the screen, then let the page show through.
    const r = d.getBoundingClientRect();
    const cover = (Math.max(innerWidth, innerHeight) * 2.6) / Math.min(r.width, r.height);
    const originY = r.top + r.height * 0.62;
    d.style.transformOrigin = `50% ${((originY - r.top) / r.height) * 100}%`;
    el.querySelectorAll<HTMLElement>("[data-portal-text]").forEach((t) =>
      t.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-12px)" }], { duration: 380, easing: "ease-in", fill: "forwards" }),
    );
    d.animate([{ transform: "scale(1)" }, { transform: `scale(${cover})` }], {
      duration: 1150,
      easing: "cubic-bezier(0.7, 0, 0.84, 0)",
      fill: "forwards",
    })
      .finished.then(() => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" }).finished)
      .then(done);
  }, []);

  useEffect(() => {
    if (!open) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {}
    if (seen) {
      document.documentElement.classList.remove("portal-open");
      setOpen(false);
      return;
    }
    document.documentElement.classList.add("portal-open");
    window.scrollTo(0, 0);
    root.current?.focus();
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 4) enter();
    };
    let y0 = 0;
    const onTouchStart = (e: TouchEvent) => (y0 = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (y0 - e.touches[0].clientY > 24) enter();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      enter();
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, enter]);

  if (!open) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${profile.name}'s portfolio`}
      tabIndex={-1}
      onClick={enter}
      className="portal fixed inset-0 z-[100] cursor-pointer overflow-hidden bg-[#050505] text-white outline-none select-none"
    >
      {/* Floor: the doorway's light spills toward the viewer. */}
      <div aria-hidden="true" className="portal-floor absolute inset-0" />

      {/* The doorway: stone frame, lit opening. */}
      <div ref={door} aria-hidden="true" className="portal-door absolute top-[58%] left-1/2 h-[min(56vh,30rem)] w-[min(30vh,16rem)] -translate-x-1/2 -translate-y-1/2">
        <div className="portal-frame absolute -inset-[14%] rounded-t-[999px]" />
        <div className="portal-light absolute inset-0 rounded-t-[999px]" />
      </div>

      <h1 data-portal-text className="portal-title absolute inset-x-0 top-[4vh] text-center font-serif text-[clamp(44px,10.5vw,168px)] leading-[0.9] tracking-[-0.02em] uppercase">
        {profile.name}
      </h1>
      <div data-portal-text className="absolute inset-x-6 top-[calc(4vh+clamp(44px,10.5vw,168px)+0.75rem)] flex justify-between text-[11px] font-semibold tracking-[0.08em] uppercase sm:inset-x-14">
        <span>AI engineer</span>
        <span>Mumbai, India</span>
      </div>
      <p data-portal-text className="absolute bottom-8 left-6 max-w-[16rem] text-sm leading-snug font-medium sm:left-14">
        AI systems, shipped to real users. Step through to see the work.
      </p>
      <button
        data-portal-text
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          enter();
        }}
        className="absolute right-6 bottom-8 text-sm font-medium underline-offset-4 hover:underline sm:right-14"
      >
        Scroll or click to enter
      </button>
    </div>
  );
}
