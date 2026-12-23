"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

/*
 * Page changes as a design-tool canvas: the current page zooms out into a frame on a dotted canvas
 * where every page sits side by side, the camera pans to the destination frame, then zooms in.
 * The page being left is shown as a static copy of its DOM; pages seen before keep their copy,
 * pages not yet visited show a wireframe until they load. Plain navigation with reduced motion.
 */

const ROW = [
  { path: "/", label: "Home" },
  { path: "/works", label: "Works" },
  { path: "/writing", label: "Writing" },
  { path: "/about", label: "About" },
];

/** Pages that take part in the canvas (the printable one-pagers don't). */
const isCanvasPage = (path: string) => /^\/(works|about|writing|awards|tools)?$/.test(path) || /^\/(writing|projects)\/[^/]+$/.test(path);

/** Base frame a page hangs next to, so a case study sits right after Works. */
function parentOf(path: string) {
  if (path.startsWith("/projects/")) return "/works";
  if (path.startsWith("/writing/")) return "/writing";
  if (path === "/awards" || path === "/tools") return "/about";
  return path;
}

function rowFor(paths: string[], titles: Record<string, string>) {
  const row = ROW.map((r) => ({ ...r }));
  for (const p of paths) {
    if (row.some((r) => r.path === p)) continue;
    const at = row.findIndex((r) => r.path === parentOf(p));
    row.splice(at + 1, 0, { path: p, label: titles[p] ?? p.split("/").pop() ?? p });
  }
  return row;
}

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Turn a copy of a page into an inert picture: no ids, no layers for agents, no replayed animations. */
function freeze(el: HTMLElement) {
  el.removeAttribute("id");
  el.removeAttribute("style");
  el.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  el.querySelectorAll("[data-layer]").forEach((n) => n.removeAttribute("data-layer"));
  el.classList.add("canvas-snap");
  return el;
}

/** A page's server-rendered markup, frozen, for frames the visitor hasn't opened yet. */
async function fetchSnapshot(path: string) {
  try {
    const res = await fetch(path, { headers: { accept: "text/html" } });
    if (!res.ok) return null;
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    const f = doc.getElementById("frame");
    return f ? freeze(document.importNode(f, true) as HTMLElement) : null;
  } catch {
    return null;
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function CanvasFrame({ titles, children }: { titles: Record<string, string>; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const snapshots = useRef(new Map<string, HTMLElement>());
  const busy = useRef(false);
  const arrived = useRef<{ path: string; resolve: () => void } | null>(null);

  // Resolve the pending "new page has rendered" promise once the route commits.
  useEffect(() => {
    const a = arrived.current;
    if (a && a.path === pathname) requestAnimationFrame(() => requestAnimationFrame(a.resolve));
  }, [pathname]);

  const navigate = useCallback(
    async (url: URL) => {
      const f = frame.current, c = canvas.current, w = world.current;
      const src = location.pathname;
      const dst = url.pathname;
      const href = url.pathname + url.search + url.hash;
      if (busy.current || !f || !c || !w || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      busy.current = true;

      const W = document.documentElement.clientWidth;
      const H = innerHeight;
      const gap = W * 0.16;
      const row = rowFor([src, dst], titles);
      const si = row.findIndex((r) => r.path === src);
      const di = row.findIndex((r) => r.path === dst);
      const s = Math.min(0.3, (W * 0.84) / (3 * W + 2 * gap));
      const slotX = (i: number) => i * (W + gap);
      const cam = (i: number, k: number) => `translate(${W / 2 - k * (slotX(i) + W / 2)}px, ${H / 2 - (k * H) / 2}px) scale(${k})`;
      const camAt = (i: number, k: number, j: number) => `translate(${W / 2 - k * (slotX(i) + W / 2) + k * slotX(j)}px, ${H / 2 - (k * H) / 2}px) scale(${k})`;

      // Freeze a copy of the page being left, scrolled as it is now.
      snapshots.current.set(src, freeze(f.cloneNode(true) as HTMLElement));
      const scrolled = scrollY;

      // Lay out the frames.
      w.replaceChildren();
      row.forEach((r, i) => {
        const slot = document.createElement("div");
        slot.className = `canvas-slot${i === di ? " is-target" : ""}`;
        slot.style.cssText = `left:${slotX(i)}px;width:${W}px;height:${H}px;--k:${s}`;
        const label = document.createElement("span");
        label.className = "canvas-label";
        label.textContent = r.label;
        slot.append(label);
        const view = document.createElement("div");
        view.className = "canvas-view";
        const copy = snapshots.current.get(r.path);
        if (copy) {
          const inner = copy.cloneNode(true) as HTMLElement;
          if (r.path === src) inner.style.transform = `translateY(${-scrolled}px)`;
          view.append(inner);
        } else {
          view.innerHTML = '<div class="canvas-wire"><i></i><b></b><b></b><b class="short"></b><u></u><u></u></div>';
        }
        slot.append(view);
        if (i === di) {
          const size = document.createElement("span");
          size.className = "canvas-size";
          size.textContent = `${Math.round(W)} × ${Math.round(H)}`;
          slot.append(size);
        }
        w.append(slot);
      });

      document.documentElement.classList.add("canvas-mode");
      c.hidden = false;
      w.style.transform = cam(si, 1);
      f.style.visibility = "hidden";
      scrollTo({ top: 0, behavior: "instant" });

      // A destination never seen before gets its picture while the camera is moving.
      if (!snapshots.current.has(dst)) {
        fetchSnapshot(dst).then((snapDst) => {
          const view = w.querySelector<HTMLElement>(".is-target .canvas-view");
          if (!snapDst || !view || !busy.current) return;
          snapshots.current.set(dst, snapDst);
          view.replaceChildren(snapDst.cloneNode(true));
        });
      }

      const committed = new Promise<void>((resolve) => (arrived.current = { path: dst, resolve }));
      router.push(href, { scroll: false });

      const move = (el: HTMLElement, from: string, to: string, ms: number) =>
        el.animate([{ transform: from }, { transform: to }], { duration: ms, easing: EASE, fill: "forwards" }).finished;

      await move(w, cam(si, 1), cam(si, s), 480);
      if (si !== di) await move(w, cam(si, s), cam(di, s), Math.min(900, 420 + Math.abs(di - si) * 140));
      await Promise.race([committed, sleep(5000)]);
      arrived.current = null;

      // The new page takes its frame's place, then the camera zooms in on it.
      Object.assign(f.style, { position: "fixed", top: "0", left: "0", width: `${W}px`, height: `${H}px`, overflow: "hidden", zIndex: "45", transformOrigin: "0 0", transform: camAt(di, s, di), visibility: "visible" });
      w.querySelector<HTMLElement>(".is-target .canvas-view")?.replaceChildren();
      await sleep(120);
      await Promise.all([move(w, cam(di, s), cam(di, 1), 520), move(f, camAt(di, s, di), camAt(di, 1, di), 520)]);

      f.getAnimations().forEach((a) => a.cancel());
      w.getAnimations().forEach((a) => a.cancel());
      f.removeAttribute("style");
      c.hidden = true;
      w.replaceChildren();
      document.documentElement.classList.remove("canvas-mode");
      if (url.hash) document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
      busy.current = false;
    },
    [router, titles],
  );

  // Once the page is idle, fetch pictures of the main pages so their frames aren't blank.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      ROW.forEach(async (r) => {
        if (r.path === location.pathname || snapshots.current.has(r.path)) return;
        const snap = await fetchSnapshot(r.path);
        if (snap && !snapshots.current.has(r.path)) snapshots.current.set(r.path, snap);
      });
    }, 3000);
    return () => clearTimeout(t);
  }, []);

  // Take over same-site clicks between canvas pages; everything else navigates normally.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (!isCanvasPage(url.pathname) || !isCanvasPage(location.pathname)) return;
      e.preventDefault();
      e.stopPropagation();
      navigate(url);
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [navigate]);

  return (
    <>
      <div ref={frame} id="frame" className="bg-background">
        {children}
      </div>
      <div ref={canvas} hidden aria-hidden="true" className="studio-canvas">
        <div ref={world} className="canvas-world" />
      </div>
    </>
  );
}
