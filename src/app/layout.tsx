import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { AskWidget } from "@/components/ask-widget";
import { SiteTerminal, type TerminalData } from "@/components/site-terminal";
import { Cover, Footer, Header, ProfileHeader } from "@/components/sections";
import { MobileTabBar, TabNav } from "@/components/tab-nav";
import { Toaster } from "@/components/toaster";
import { ContextMenu } from "@/components/context-menu";
import { ContactSheet } from "@/components/contact-sheet";
import { themeInitScript } from "@/lib/theme-init";
import { ViewTransition } from "react";
import { Sidebar } from "@/components/sidebar";
import { ActivityTicker } from "@/components/activity-ticker";
import { SectionMap } from "@/components/section-map";
import { AmbientRobot } from "@/components/ambient-robot";
import { Spotlight } from "@/components/spotlight";
import { Shortcuts } from "@/components/shortcuts";
import { KonamiGame } from "@/components/konami-game";
import { Separator } from "@/components/ui";
import { awards, experience, profile, projects, techStack } from "@/data/profile";

const terminalData: TerminalData = {
  name: profile.name,
  roles: profile.roles,
  location: profile.location,
  email: profile.email,
  github: profile.github,
  linkedin: profile.linkedin,
  resume: profile.resume,
  now: profile.now.items,
  projects: projects.map(({ slug, title, tagline, stack, description }) => ({ slug, title, tagline, stack, description })),
  skills: techStack,
  awards: awards.map((a) => `${a.title} (${a.org})`),
  experience: experience.flatMap((e) => e.positions.map((p) => ({ company: e.company, title: p.title, period: p.period }))),
};
import "./globals.css";

const feedbackEnabled = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

// Absolute base for social preview image URLs. Set NEXT_PUBLIC_SITE_URL to your domain when you deploy;
// on Vercel the production URL is picked up automatically.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.name} — ${profile.roles[0]}`, template: `%s — ${profile.name}` },
  description: profile.about[0],
  openGraph: {
    title: profile.name,
    description: profile.about[0],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} pb-16 font-sans sm:pb-0`}>
        <a href="#main" className="sr-only z-[200] rounded-md bg-foreground px-3 py-2 text-sm text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AmbientRobot />
          <Header />
          <ActivityTicker />
          {/* One column up to xl; from xl a sticky profile sidebar plus the main column. */}
          <div data-content-column className="relative mx-auto max-w-3xl border-x bg-background xl:max-w-6xl print:max-w-none print:border-0">
            <Cover />
            <div className="xl:grid xl:grid-cols-[18rem_minmax(0,1fr)]">
              <aside className="hidden border-r xl:block print:hidden" aria-label="Profile">
                <div className="sticky top-12 max-h-[calc(100vh-3rem)] overflow-y-auto">
                  <Sidebar />
                </div>
              </aside>
              <div className="min-w-0">
                <div className="xl:hidden">
                  <ProfileHeader />
                </div>
                <TabNav />
                <main id="main" tabIndex={-1} className="outline-none">
                  {/* Route changes crossfade (React view transitions; no animation where unsupported). */}
                  <ViewTransition>{children}</ViewTransition>
                </main>
                <Separator />
                <Footer />
              </div>
            </div>
          </div>
          <MobileTabBar />
          <Toaster />
          <ContextMenu />
          <ContactSheet email={profile.email} resume={profile.resume} calLink={profile.calLink} feedback={feedbackEnabled} />
          <SectionMap />
          <Spotlight />
          <Shortcuts />
          <KonamiGame />
          <AskWidget />
          <SiteTerminal data={terminalData} />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
