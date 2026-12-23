"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, FileText, House, LayoutGrid, Mail, MessageCircle, MousePointer2, PenLine } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { BrandMark } from "@/components/studio/brand";
import { WORK } from "@/components/studio/chrome";
import { ProjectCover } from "@/components/studio/project-cover";
import { setTool, typingInField, useTool } from "@/components/studio/tool";
import { TOOLS } from "@/components/studio/tools";
import { openSource, profile } from "@/data/profile";

const isOpen = (kind: string) => /open source/i.test(kind);
const PROJECTS = WORK.filter((w) => !isOpen(w.kind));
const OWN_OSS = WORK.filter((w) => isOpen(w.kind));

type Folder = "projects" | "oss";

/** Groups appear as the screen widens: pages and folders always, then canvas tools, then links. */
const FROM = { md: "hidden md:flex", lg: "hidden lg:flex" } as const;
const RULE = { md: "hidden md:block", lg: "hidden lg:block" } as const;

/** Resting icon size, the size right under the cursor, and how far (px) the swell reaches. */
const BASE = 44;
const MAX = 68;
const REACH = 150;

/** The dock entry a page belongs to: case studies under Works, posts under Writing, awards under About. */
function section(path: string) {
  if (path === "/") return "/";
  if (path.startsWith("/works") || path.startsWith("/projects")) return "/works";
  if (path.startsWith("/writing")) return "/writing";
  if (path.startsWith("/about") || path.startsWith("/awards")) return "/about";
  if (path.startsWith("/tools")) return "/tools";
  return "";
}

/**
 * Floating app dock at the bottom of every studio page, macOS style: icons swell as the cursor
 * passes over them, with a label above and a dot under the current page. Three folders (Projects,
 * Open source, Tools) open a stack above the dock. V selects, C comments, Esc closes and selects.
 */
export function Dock() {
  const pathname = usePathname();
  const tool = useTool();
  const nav = useRef<HTMLElement>(null);
  const [folder, setFolder] = useState<Folder | null>(null);

  useEffect(() => setFolder(null), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typingInField(e)) return;
      const k = e.key.toLowerCase();
      if (k === "escape") setFolder(null);
      if (k === "v" || k === "escape") setTool("select");
      else if (k === "c") setTool("comment");
    };
    const onDown = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setFolder(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // Magnification: sizes are written straight to the tiles, no React render per mouse move.
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)");
    let frame = 0;
    let x: number | null = null;
    const paint = () => {
      frame = 0;
      for (const t of el.querySelectorAll<HTMLElement>("[data-tile]")) {
        let size = BASE;
        if (x !== null) {
          const r = t.getBoundingClientRect();
          const d = Math.abs(x - (r.left + r.width / 2));
          if (d < REACH) size = BASE + (MAX - BASE) * Math.cos((d / REACH) * (Math.PI / 2)) ** 2;
        }
        t.style.setProperty("--s", `${size}px`);
      }
    };
    const move = (e: PointerEvent) => {
      if (still.matches || e.pointerType !== "mouse") return;
      // Over an open folder's stack, keep the dock at rest.
      x = (e.target as HTMLElement).closest("[data-stack]") ? null : e.clientX;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      x = null;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  const active = section(pathname);
  const toggle = (f: Folder) => setFolder((cur) => (cur === f ? null : f));

  return (
    <nav ref={nav} aria-label="Dock" className="dock fixed bottom-3 left-1/2 z-50 -translate-x-1/2 print:hidden">
      

      <ul className="flex items-end gap-1.5 rounded-[22px] px-2 pt-2 pb-2">
        <Tile label="Home" href="/" on={active === "/"} className="bg-gradient-to-b from-neutral-700 to-neutral-950 text-white">
          <House className="size-[46%]" />
        </Tile>
        <Tile label="Works" href="/works" on={active === "/works"} className="bg-gradient-to-b from-[#5ea2ff] to-[#1d5ff0] text-white">
          <LayoutGrid className="size-[46%]" />
        </Tile>
        <Tile label="Writing" href="/writing" on={active === "/writing"} className="bg-gradient-to-b from-[#ffb057] to-[#f2700d] text-white">
          <PenLine className="size-[46%]" />
        </Tile>
        <Tile label="About" href="/about" on={active === "/about"} className="bg-neutral-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/soham.jpg" alt="" className="size-full object-cover" />
        </Tile>

        <li aria-hidden="true" className="mx-1 h-10 w-px self-center bg-black/15 dark:bg-white/15" />

        <Tile label="Projects" tip={`Projects · ${PROJECTS.length}`} expanded={folder === "projects"} onClick={() => toggle("projects")} bare>
          <FolderIcon emblem={<LayoutGrid className="size-full" strokeWidth={2.4} />} />
        </Tile>
        {folder === "projects" && <Fan folder="projects" pathname={pathname} />}
        <Tile label="Open source" tip={`Open source · ${OWN_OSS.length + openSource.length}`} expanded={folder === "oss"} onClick={() => toggle("oss")} bare>
          <FolderIcon emblem={<GitHubIcon className="size-full" />} />
        </Tile>
        {folder === "oss" && <Fan folder="oss" pathname={pathname} />}
        <Tile label="Tools" tip="Tools: where and how I use them" href="/tools" on={active === "/tools"} className="bg-gradient-to-b from-white to-neutral-100">
          <span className="grid size-[76%] grid-cols-2 grid-rows-2 gap-[10%]">
            {TOOLS.slice(0, 4).map((t) => (
              <span key={t.brand.name} className="grid place-items-center text-neutral-900">
                <BrandMark brand={t.brand} className="size-full" />
              </span>
            ))}
          </span>
        </Tile>

        <Rule from="md" />
        <Tile
          label="Select · V"
          tip="Press V to inspect the page"
          pressed={tool === "select"}
          onClick={() => setTool("select")}
          from="md"
          className={tool === "select" ? "bg-gradient-to-b from-[#5ea2ff] to-[#2563eb] text-white" : "bg-gradient-to-b from-white to-neutral-200 text-neutral-800"}
        >
          <MousePointer2 className="size-[42%]" />
        </Tile>
        <Tile
          label="Comment · C"
          tip="Press C to leave me a comment"
          pressed={tool === "comment"}
          onClick={() => setTool(tool === "comment" ? "select" : "comment")}
          from="md"
          className={tool === "comment" ? "bg-gradient-to-b from-[#5ea2ff] to-[#2563eb] text-white" : "bg-gradient-to-b from-[#ffe27a] to-[#f5b700] text-neutral-900"}
        >
          <MessageCircle className="size-[42%]" />
        </Tile>

        <Rule from="lg" />
        <Tile label="GitHub" href={profile.github} external from="lg" className="bg-[#0d1117] text-white">
          <GitHubIcon className="size-[48%]" />
        </Tile>
        <Tile label="Email" href={`mailto:${profile.email}`} external from="lg" className="bg-gradient-to-b from-[#6cc4ff] to-[#1a8cff] text-white">
          <Mail className="size-[44%]" />
        </Tile>
        <Tile label="Resume" href={profile.resume} external from="lg" className="bg-gradient-to-b from-white to-neutral-200 text-[#e5484d]">
          <FileText className="size-[44%]" />
        </Tile>
      </ul>
    </nav>
  );
}

/** A macOS-style blue folder, with the folder's symbol embossed on the front. */
function FolderIcon({ emblem }: { emblem: React.ReactNode }) {
  return (
    <span className="relative block size-full">
      <svg viewBox="0 0 64 64" aria-hidden="true" className="absolute inset-0 size-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.2)]">
        <defs>
          <linearGradient id="folder-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5fb2f2" />
            <stop offset="1" stopColor="#2f8be0" />
          </linearGradient>
          <linearGradient id="folder-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9fd8ff" />
            <stop offset="1" stopColor="#5cb3f5" />
          </linearGradient>
        </defs>
        <path d="M6 13.5A3.5 3.5 0 0 1 9.5 10h14.2a3.5 3.5 0 0 1 2.6 1.2l2.4 2.6H54.5A3.5 3.5 0 0 1 58 17.3V50a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="url(#folder-back)" />
        <rect x="6" y="20" width="52" height="34" rx="4" fill="url(#folder-front)" />
        <rect x="6" y="20" width="52" height="1.2" rx="0.6" fill="#ffffff" opacity="0.7" />
      </svg>
      <span className="absolute top-[47%] left-1/2 size-[30%] -translate-x-1/2 text-[#2a7fd0] opacity-70 drop-shadow-[0_0.5px_0_rgba(255,255,255,0.7)]">{emblem}</span>
    </span>
  );
}

/**
 * An open folder: a white panel rising out of the folder with its items, nearest first,
 * each with its name to the left of its icon.
 */
function Fan({ folder, pathname }: { folder: Folder; pathname: string }) {
  const items =
    folder === "projects"
      ? PROJECTS.map((p) => ({ key: p.slug, label: p.title, href: `/projects/${p.slug}${p.demos?.length ? "#try" : ""}`, external: false, icon: <ProjectCover project={p} size="sm" />, here: pathname === `/projects/${p.slug}` }))
      : [
          ...OWN_OSS.map((p) => ({ key: p.slug, label: p.title, href: `/projects/${p.slug}${p.demos?.length ? "#try" : ""}`, external: false, icon: <ProjectCover project={p} size="sm" />, here: pathname === `/projects/${p.slug}` })),
          ...openSource.map((o) => ({
            key: o.href,
            label: `${o.title.replace(/ in Hugging Face Transformers$/, " · Transformers")} · ${o.note.split(" · ")[0]}`,
            href: o.href,
            external: true,
            icon: (
              <span className="grid size-full place-items-center bg-[#0d1117] text-white">
                <GitHubIcon className="size-1/2" />
              </span>
            ),
            here: false,
          })),
        ];
  return (
    <li data-stack className="pointer-events-none relative -ml-1.5 w-0 self-stretch">
      <ul role="group" aria-label={folder === "projects" ? "Projects" : "Open source"} className="pointer-events-auto absolute -right-3 bottom-full mb-2 flex flex-col-reverse gap-1 rounded-2xl bg-white p-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/10 dark:bg-neutral-900 dark:ring-white/10">
        {items.map((it, i) => {
          const body = (
            <>
              <span className="flex-1 text-right text-[13px] font-medium whitespace-nowrap">
                {it.label}
                {it.external && <ArrowUpRight className="ml-0.5 inline size-3" />}
              </span>
              <span className={`size-10 shrink-0 overflow-hidden rounded-[24%] shadow-[0_2px_6px_rgba(0,0,0,0.2)] ${it.here ? "ring-2 ring-[#3b82f6]" : ""}`}>{it.icon}</span>
            </>
          );
          const cls = "fan-item flex items-center gap-3 rounded-xl py-1.5 pr-1.5 pl-3 transition-colors hover:bg-neutral-100 dark:hover:bg-white/10";
          const style = { animationDelay: `${i * 35}ms` } as React.CSSProperties;
          return (
            <li key={it.key} style={style}>
              {it.external ? (
                <a href={it.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {body}
                </a>
              ) : (
                <Link href={it.href} aria-current={it.here ? "page" : undefined} className={cls}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

type TileProps = {
  label: string;
  tip?: string;
  className?: string;
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  /** Only from this screen width up. */
  from?: keyof typeof FROM;
  on?: boolean;
  pressed?: boolean;
  /** For folders: whether its stack is open. */
  expanded?: boolean;
  /** No tile behind the icon (folders draw their own shape). */
  bare?: boolean;
  onClick?: () => void;
};

/** One dock icon: a rounded app tile that swells with --s, a label above, a dot under the open page. */
function Tile({ label, tip, className = "", children, href, external, from, on, pressed, expanded, bare, onClick }: TileProps) {
  const face = bare
    ? "dock-tile grid place-items-center"
    : `dock-tile grid place-items-center overflow-hidden rounded-[24%] shadow-[0_2px_6px_rgba(0,0,0,0.18),inset_0_0_0_0.5px_rgba(0,0,0,0.12)] ${className}`;
  const body = external ? (
    <a href={href} target={href?.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" aria-label={label} data-tile className={face}>
      {children}
    </a>
  ) : href ? (
    <Link href={href} aria-label={label} aria-current={on ? "page" : undefined} data-tile className={face}>
      {children}
    </Link>
  ) : (
    <button type="button" aria-label={tip ?? label} aria-pressed={pressed} aria-expanded={expanded} onClick={onClick} data-tile className={face}>
      {children}
    </button>
  );
  return (
    <li className={`group relative flex-col items-center ${from ? FROM[from] : "flex"}`}>
      {!expanded && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full mb-2.5 rounded-md bg-neutral-900/85 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
        >
          {tip ?? label}
        </span>
      )}
      {body}
      <span aria-hidden="true" className={`mt-1 size-1 rounded-full bg-neutral-800 dark:bg-white ${on || expanded ? "opacity-100" : "opacity-0"}`} />
    </li>
  );
}

function Rule({ from }: { from: keyof typeof RULE }) {
  return <li aria-hidden="true" className={`mx-1 h-10 w-px self-center bg-black/15 dark:bg-white/15 ${RULE[from]}`} />;
}
