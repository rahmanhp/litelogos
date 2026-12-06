import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource-variable/inter";
import "./globals.css";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Lite Logos — free brand logos as clean SVGs (coming soon)",
    template: "%s · Lite Logos",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: [...SITE.keywords],
  alternates: { canonical: "/" },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  // Set GOOGLE_SITE_VERIFICATION in Vercel (Production) to verify the site in Google Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: {
    title: SITE.name,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

// 0.0.0 (coming soon) is dark only, so the theme is fixed on <html> with no toggle and no pre-paint script.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-dvh bg-bg text-fg antialiased">
        {children}
        {/* Cookieless, anonymous page views and Core Web Vitals (Vercel). */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
