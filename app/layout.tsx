import type { Metadata, Viewport } from "next";
import { Geist, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";
import { profile } from "@/content/profile";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: `${profile.name} — AI Engineer`,
    template: `%s · ${profile.name}`,
  },
  description: profile.valueStatement,
  applicationName: `${profile.name} — portfolio`,
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  keywords: [
    "AI Engineer",
    "Agentic AI Engineer",
    "Forward Deployed AI Engineer",
    "LLM platform",
    "RAG",
    "LangGraph",
    "MCP",
    profile.name,
  ],
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} — AI Engineer`,
    description: profile.valueStatement,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — AI Engineer`,
    description: profile.valueStatement,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06080d" },
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${plexMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="grain flex min-h-dvh flex-col">
        <ThemeProvider>
          <MotionProvider>
            <a
              href="#main"
              className="sr-only z-[100] rounded-md bg-signal px-4 py-2 font-medium text-signal-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
              Skip to content
            </a>
            <SiteNav />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
