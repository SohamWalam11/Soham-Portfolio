import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { AskWidget } from "@/components/ask-widget";
import { Agents } from "@/components/studio/agents";
import { CanvasFrame } from "@/components/studio/canvas-nav";
import { Comments } from "@/components/studio/comments";
import { Dock } from "@/components/studio/dock";
import { PortalIntro } from "@/components/studio/portal";
import { SelectOverlay } from "@/components/studio/select-overlay";
import { ThemeToggle } from "@/components/studio/theme-toggle";
import { posts } from "@/data/posts";
import { profile, projects } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import "../globals.css";

// Root layout for the whole site. Pages render inside a CanvasFrame, which animates page changes
// as a zoom across a design-tool canvas. The first version of the site is kept in archive/site-v1.

/** Frame labels for pages beyond the main four, shown on the canvas during page changes. */
const titles: Record<string, string> = {
  "/awards": "Awards",
  "/tools": "Tools",
  ...Object.fromEntries(projects.map((p) => [`/projects/${p.slug}`, p.title])),
  ...Object.fromEntries(posts.map((p) => [`/writing/${p.slug}`, p.title])),
};

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name} — AI engineer in ${profile.location.split(",")[0]}`,
  description: profile.about[0],
  openGraph: { title: profile.name, description: profile.about[0], url: "/", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${sans.variable} ${mono.variable} overflow-x-clip bg-background font-sans text-foreground antialiased`}>
        {/* Before first paint: start the home page behind its portal intro, or skip it if already seen this session. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname==="/"){document.documentElement.classList.add(sessionStorage.getItem("portal-seen")?"portal-skip":"portal-open")}}catch(e){}`,
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-foreground focus:px-3 focus:py-2 focus:text-background">
            Skip to content
          </a>
          <CanvasFrame titles={titles}>{children}</CanvasFrame>
          <Agents />
          <SelectOverlay />
          <Comments />
          <ThemeToggle />
          <Dock />
          <AskWidget />
          <PortalIntro />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
