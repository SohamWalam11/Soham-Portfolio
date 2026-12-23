"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type TerminalData = {
  name: string;
  roles: string[];
  location: string;
  email: string;
  github: string;
  linkedin: string;
  resume: string;
  now: string[];
  projects: { slug: string; title: string; tagline: string; stack: string[]; description: string[] }[];
  skills: { group: string; items: string[] }[];
  awards: string[];
  experience: { company: string; title: string; period: string }[];
};

type Line = { kind: "in" | "out" | "err"; text: string };

const PAGES: Record<string, string> = { home: "/", overview: "/overview", experience: "/experience", projects: "/projects", awards: "/awards", writing: "/writing" };

/** A small terminal over the site's data. Opens with ` (backtick) or the command menu. */
export function SiteTerminal({ data }: { data: TerminalData }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if (e.key === "`" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    }
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-terminal", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-terminal", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      if (lines.length === 0) setLines([{ kind: "out", text: `Welcome. Type 'help' to see commands.` }]);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, lines.length]);

  // Braces matter: newer browsers return a Promise from scrollIntoView, and React must not get it as a cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  function exec(raw: string): Line[] | "clear" | "exit" {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    const out = (...t: string[]): Line[] => t.map((text) => ({ kind: "out", text }));
    switch (cmd) {
      case "":
        return [];
      case "help":
        return out(
          "whoami               who is this",
          "ls projects|skills|awards|experience",
          "cat <project>        read about a project (e.g. cat rosfix)",
          "skills --grep <term> find a skill (e.g. skills --grep rag)",
          "now                  what I'm working on",
          "open <page>          overview, experience, projects, awards, writing",
          "contact              email and links",
          "resume               open the resume PDF",
          "clear                clear the screen",
          "exit                 close the terminal",
        );
      case "whoami":
        return out(`${data.name} · ${data.roles.join(" · ")}`, data.location);
      case "now":
        return out(...data.now.map((n) => `→ ${n}`));
      case "ls":
        if (arg === "projects") return out(...data.projects.map((p) => `${p.slug.padEnd(22)} ${p.tagline}`));
        if (arg === "skills") return out(...data.skills.map((g) => `${g.group}: ${g.items.join(", ")}`));
        if (arg === "awards") return out(...data.awards);
        if (arg === "experience") return out(...data.experience.map((e) => `${e.period.padEnd(22)} ${e.title} @ ${e.company}`));
        return out("projects  skills  awards  experience");
      case "cat": {
        const p = data.projects.find((x) => x.slug === arg.toLowerCase() || x.title.toLowerCase() === arg.toLowerCase());
        if (!p) return [{ kind: "err", text: `cat: ${arg || "<project>"}: no such project. Try 'ls projects'.` }];
        return out(`# ${p.title}`, p.tagline, "", ...p.description, "", `stack: ${p.stack.join(", ")}`, `more: /projects/${p.slug}`);
      }
      case "skills": {
        const term = args[0] === "--grep" ? args.slice(1).join(" ").toLowerCase() : arg.toLowerCase();
        if (!term) return out(...data.skills.map((g) => `${g.group}: ${g.items.join(", ")}`));
        const hits = data.skills.flatMap((g) => g.items.filter((i) => i.toLowerCase().includes(term)).map((i) => `${i}  (${g.group})`));
        return hits.length ? out(...hits) : [{ kind: "err", text: `no skill matches '${term}'` }];
      }
      case "contact":
        return out(`email     ${data.email}`, `github    ${data.github}`, `linkedin  ${data.linkedin}`);
      case "resume":
        if (data.resume) window.open(data.resume, "_blank", "noopener,noreferrer");
        return out(data.resume ? "Opening resume…" : "No resume available.");
      case "open": {
        const href = PAGES[arg.toLowerCase()];
        if (!href) return [{ kind: "err", text: `open: unknown page '${arg}'. Pages: ${Object.keys(PAGES).join(", ")}` }];
        router.push(href);
        return out(`Opening ${arg}…`);
      }
      case "clear":
        return "clear";
      case "exit":
        return "exit";
      case "sudo":
        return [{ kind: "err", text: "Nice try." }];
      default:
        return [{ kind: "err", text: `${cmd}: command not found. Type 'help'.` }];
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const raw = input;
    setInput("");
    setHIdx(-1);
    if (raw.trim()) setHistory((h) => [raw, ...h].slice(0, 50));
    const result = exec(raw);
    if (result === "clear") setLines([]);
    else if (result === "exit") setOpen(false);
    else setLines((l) => [...l, { kind: "in", text: raw }, ...result]);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const i = Math.min(hIdx + 1, history.length - 1);
      setHIdx(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(Math.max(i, -1));
      setInput(i >= 0 ? history[i] : "");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[90] h-[50vh] border-t border-zinc-800 bg-zinc-950/95 font-mono text-[13px] text-zinc-200 backdrop-blur" role="dialog" aria-label="Terminal" onClick={() => inputRef.current?.focus()}>
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-1.5 text-[11px] text-zinc-500">
        <span>guest@{data.name.split(" ")[0].toLowerCase()}: ~</span>
        <button type="button" onClick={() => setOpen(false)} className="hover:text-zinc-200">
          esc to close
        </button>
      </div>
      <div className="h-[calc(100%-2rem)] overflow-y-auto px-4 py-2">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap ${l.kind === "err" ? "text-red-400" : l.kind === "in" ? "text-zinc-100" : "text-zinc-400"}`}>
            {l.kind === "in" ? <span><span className="text-emerald-400">$ </span>{l.text}</span> : l.text || " "}
          </div>
        ))}
        <form onSubmit={submit} className="flex items-center">
          <span className="text-emerald-400">$&nbsp;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-zinc-100 outline-none"
          />
        </form>
        <div ref={endRef} />
      </div>
    </div>
  );
}
