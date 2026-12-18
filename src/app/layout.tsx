import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-header";
import { Toaster } from "@/components/toast";
import { en as copy } from "@/content/en";
import { KEYBOARD_SCRIPT } from "@/lib/keyboard";
import { SITE } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: copy.meta.title, template: `%s · ${SITE.name}` },
  description: copy.meta.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: [...copy.meta.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    url: SITE.url,
    siteName: SITE.name,
    locale: SITE.locale.replace("-", "_"),
    type: "website",
  },
  twitter: { card: "summary_large_image", title: copy.meta.ogTitle, description: copy.meta.ogDescription },
  // The favicon follows the device's color scheme (not the site's theme toggle), so it stays visible in the browser's
  // own tab bar: the dark logo on light systems, the light logo on dark ones.
  icons: {
    icon: [
      { url: "/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      { url: "/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
    ],
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme script may set `data-theme` before React hydrates, hence suppressHydrationWarning on <html> only.
    <html lang={SITE.lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + KEYBOARD_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg text-body text-fg antialiased">
        <Toaster>
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
        </Toaster>
        {/* Cookieless, anonymous page views and Core Web Vitals (Vercel). See /privacy. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
