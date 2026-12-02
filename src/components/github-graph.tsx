type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
type ApiResponse = { total: Record<string, number>; contributions: Day[] };

const LEVEL_CLASS = [
  "bg-muted",
  "bg-emerald-200 dark:bg-emerald-900",
  "bg-emerald-400 dark:bg-emerald-700",
  "bg-emerald-500 dark:bg-emerald-500",
  "bg-emerald-700 dark:bg-emerald-300",
];

async function getContributions(username: string): Promise<ApiResponse | null> {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return (await res.json()) as ApiResponse;
  } catch {
    return null;
  }
}

export async function GitHubGraph({ username, profileUrl }: { username: string; profileUrl: string }) {
  const data = await getContributions(username);
  if (!data || data.contributions.length === 0) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        Contribution graph unavailable.{" "}
        <a href={profileUrl} className="underline underline-offset-4">
          View on GitHub
        </a>
      </p>
    );
  }

  const days = data.contributions;
  const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  const total = data.total.lastYear ?? days.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="p-4">
      <div className="overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
          {Array.from({ length: offset }, (_, i) => (
            <span key={`pad-${i}`} className="size-2.5" />
          ))}
          {days.map((d) => (
            <span
              key={d.date}
              title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
              className={`size-2.5 rounded-[2px] ${LEVEL_CLASS[d.level]}`}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>{total.toLocaleString("en-US")} contributions in the last year</span>
        <span className="flex items-center gap-1">
          Less
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={`size-2.5 rounded-[2px] ${c}`} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
