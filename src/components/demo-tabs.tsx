"use client";

import { useState } from "react";

/** Tabs over server-rendered panels; only the selected panel is shown. */
export function DemoTabs({ tabs }: { tabs: { id: string; label: string; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <div>
      <div role="tablist" aria-label="Demo by role" className="flex flex-wrap gap-1.5 px-4 pt-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`demo-tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`demo-panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${active === t.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`demo-panel-${t.id}`} aria-labelledby={`demo-tab-${t.id}`} hidden={active !== t.id} className="px-4 pb-4">
          {t.panel}
        </div>
      ))}
    </div>
  );
}
