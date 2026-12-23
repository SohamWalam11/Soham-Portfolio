"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// The "team": one cursor per thing I've built. Each only works on its own project: it visits
// layers that mention it or link to its case study, and stays off pages about other projects.
const AGENTS = [
  { name: "Riya", short: "Ri", color: "#ec4899", project: "jree", lead: false, role: "JREE's help bot", keys: ["riya", "recall@5", "retrieval"] },
  { name: "ROSFix", short: "RF", color: "#ef4444", project: "rosfix", lead: true, role: "ROS2 static analysis", keys: ["rosfix", "ros2", "ros "] },
  { name: "HostBound", short: "HB", color: "#8b5cf6", project: "hostbound", lead: true, role: "Wasm sandbox", keys: ["hostbound", "wasm", "hostile"] },
  { name: "JREE", short: "JR", color: "#0ea5e9", project: "jree", lead: true, role: "Job-readiness platform", keys: ["jree", "interview", "exam", "edubridge"] },
] as const;

type Agent = (typeof AGENTS)[number];
type Pos = { x: number; y: number; sel: { x: number; y: number; w: number; h: number } | null; layer?: string };

/** Whether a layer is this agent's business: its project's page, a link to it, or a mention of it. */
function concerns(el: HTMLElement, a: Agent, path: string) {
  const onProject = path.match(/^\/projects\/([^/]+)/)?.[1];
  if (onProject && onProject !== a.project) return false;
  const href = (el.closest("a")?.getAttribute("href") ?? el.querySelector("a")?.getAttribute("href") ?? "").toLowerCase();
  if (href.includes(`/projects/${a.project}`)) return true;
  const text = `${el.dataset.layer ?? ""} ${(el.textContent ?? "").slice(0, 400)}`.toLowerCase();
  if (a.keys.some((k) => text.includes(k))) return true;
  // On its own case study, the project's main agent may look at anything.
  return onProject === a.project && a.lead;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Named cursors that move between layers (elements with data-layer) and select them for a moment,
 * plus the presence stack in the top-right corner, which turns them on and off.
 * Off with reduced motion and on narrow screens; the choice is remembered.
 */
export function Agents() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [pos, setPos] = useState<Pos[]>(() => AGENTS.map(() => ({ x: -100, y: -100, sel: null })));

  useEffect(() => {
    const mq = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setAllowed(mq.matches);
    sync();
    setOn(localStorage.getItem("agents") !== "off");
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!on || !allowed) return;
    let alive = true;
    const busy = new Set<HTMLElement>(); // layers another agent is heading to or holding
    const update = (i: number, p: Partial<Pos>) => setPos((all) => all.map((q, j) => (j === i ? { ...q, ...p } : q)));

    const pick = (a: Agent) => {
      const vh = innerHeight;
      const layers = [...document.querySelectorAll<HTMLElement>("main [data-layer]")].filter((el) => {
        const r = el.getBoundingClientRect();
        return !busy.has(el) && r.width > 8 && r.bottom > 40 && r.top < vh - 90 && concerns(el, a, pathname);
      });
      // Prefer the smallest matching layers: a card over the whole section that holds it.
      layers.sort((x, y) => x.offsetWidth * x.offsetHeight - y.offsetWidth * y.offsetHeight);
      return layers[Math.floor(Math.random() * Math.min(layers.length, 4))];
    };

    const run = async (i: number) => {
      // Start just outside the screen edges so they glide in.
      update(i, { x: i % 2 ? innerWidth + 60 : -320, y: scrollY + rand(120, innerHeight - 160) });
      await sleep(400 + i * 1300);
      while (alive) {
        if (document.hidden) {
          await sleep(1000);
          continue;
        }
        const el = pick(AGENTS[i]);
        const maxX = document.documentElement.clientWidth - 130;
        if (el) {
          busy.add(el);
          const r = el.getBoundingClientRect();
          const x = Math.min(maxX, r.left + r.width * rand(0.15, 0.95));
          const y = scrollY + r.top + r.height * rand(0.35, 1);
          update(i, { x, y, sel: null });
          await sleep(1500);
          if (!alive) return;
          const r2 = el.getBoundingClientRect();
          update(i, { sel: { x: r2.left - 4, y: scrollY + r2.top - 4, w: r2.width + 8, h: r2.height + 8 }, layer: el.dataset.layer });
          await sleep(rand(1600, 2600));
          update(i, { sel: null, layer: undefined });
          busy.delete(el);
        } else {
          // Nothing of its project in view: step off the page until there is.
          update(i, { x: i % 2 ? innerWidth + 60 : -320, sel: null, layer: undefined });
          await sleep(2500);
        }
        await sleep(rand(500, 2200));
      }
    };
    AGENTS.forEach((_, i) => run(i));
    return () => {
      alive = false;
      setPos(AGENTS.map(() => ({ x: -100, y: -100, sel: null })));
    };
  }, [on, allowed, pathname]);

  const toggle = () => {
    localStorage.setItem("agents", on ? "off" : "on");
    setOn(!on);
  };
  const live = on && allowed;

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={live}
        disabled={!allowed}
        title={
          allowed
            ? `${AGENTS.map((a) => `${a.name}: ${a.role}`).join(" · ")}. Each works only on its own project. Click to ${on ? "give them a break" : "wake them"}.`
            : "Agents rest on small screens and with reduced motion."
        }
        className="fixed top-5 right-[4.25rem] z-50 hidden items-center rounded-[12px] bg-neutral-900 p-1 pr-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/10 md:flex print:hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/soham.jpg" alt="" className="size-7 rounded-full object-cover ring-2 ring-neutral-900" />
        {AGENTS.map((a, i) => (
          <span
            key={a.name}
            className={`-ml-1.5 grid size-7 place-items-center rounded-full text-[10px] font-bold ring-2 ring-neutral-900 transition-opacity ${live ? "" : "opacity-40 grayscale"} ${i > 1 ? "hidden lg:grid" : ""}`}
            style={{ background: a.color }}
          >
            {a.short}
          </span>
        ))}
        <span className="ml-1.5 lg:hidden">+2</span>
        <span className="sr-only">{live ? "Agents on" : "Agents off"}</span>
      </button>

      {live && (
        <div aria-hidden="true" className="agent-layer pointer-events-none absolute top-0 left-0 z-30 hidden md:block">
          {AGENTS.map((a, i) => {
            const p = pos[i];
            return (
              <div key={a.name}>
                {p.sel && (
                  <div
                    className="agent-select absolute rounded-[3px] border-[1.5px] border-dashed"
                    style={{ left: p.sel.x, top: p.sel.y, width: p.sel.w, height: p.sel.h, borderColor: a.color }}
                  />
                )}
                <div className="absolute top-0 left-0 transition-transform duration-[1400ms] ease-[cubic-bezier(0.45,0,0.2,1)]" style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
                  <svg viewBox="0 0 16 16" className="size-4 drop-shadow-sm" fill={a.color}>
                    <path d="M1.5 1.2 14 6.3 8.2 8.1 6.3 14z" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
                  </svg>
                  <span className="ml-3 inline-block rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm" style={{ background: a.color }}>
                    {a.name}
                    {p.layer && <span className="font-medium opacity-80"> · {p.layer.length > 22 ? `${p.layer.slice(0, 21)}…` : p.layer}</span>}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
