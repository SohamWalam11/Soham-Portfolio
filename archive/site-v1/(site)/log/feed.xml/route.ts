import { profile } from "@/data/profile";
import { getLog } from "@/lib/log";
import { siteUrl } from "@/lib/site";

// RSS 2.0 feed of the shipping log (/log).
export const revalidate = 86400;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (href: string) => (href.startsWith("http") ? href : `${siteUrl}${href}`);

export async function GET() {
  const items = await getLog();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${esc(profile.name)}: shipping log</title>
<link>${siteUrl}/log</link>
<description>Releases, merged pull requests, write-ups and milestones.</description>
<language>en</language>
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${esc(abs(i.href ?? "/log"))}</link>
<guid isPermaLink="false">${esc(`${i.date}-${i.title}`)}</guid>
<pubDate>${new Date(`${i.date}T00:00:00Z`).toUTCString()}</pubDate>
<description>${esc(i.body)}</description>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
