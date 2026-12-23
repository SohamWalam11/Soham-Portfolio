"use client";

import { useSyncExternalStore } from "react";

/** The active canvas tool, shared by the dock, the selection overlay and the comment layer. */
export type Tool = "select" | "comment";

let tool: Tool = "select";
const listeners = new Set<() => void>();

export function setTool(next: Tool) {
  if (next === tool) return;
  tool = next;
  listeners.forEach((l) => l());
}

export function useTool(): Tool {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => tool,
    () => "select",
  );
}

/** True when a key press is going into a text field, so tool shortcuts should be ignored. */
export function typingInField(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}
