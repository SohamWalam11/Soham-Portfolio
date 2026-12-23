"use client";

import { useEffect, useState } from "react";

/** Local time in Mumbai, ticking each minute. Empty until mounted so SSR and client agree. */
export function LocalTime() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now ? `${now} IST` : "IST"}</span>;
}

/** Email in a chunky pill with a Copy button. */
export function CopyEmail({ email, className = "" }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={`chunky inline-flex items-center gap-1 rounded-full bg-white py-1 pr-1 pl-4 text-sm ${className}`}>
      <a href={`mailto:${email}`} className="truncate hover:underline">
        {email}
      </a>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
        className="shrink-0 rounded-full bg-k-blue px-3.5 py-1.5 font-semibold text-white transition-transform active:scale-95"
        aria-live="polite"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
