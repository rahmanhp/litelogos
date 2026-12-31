import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { ContentPage } from "@/components/site/content-page";
import { WEB_ENTRIES, getWebEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

type Params = { framework: string };

// One static page per framework, and one for JavaScript and for SVG.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return WEB_ENTRIES.map((entry) => ({ framework: entry.page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = getWebEntry((await params).framework);
  return entry ? pageMeta(entry) : {};
}

export default async function FrameworkPage({ params }: { params: Promise<Params> }) {
  const entry = getWebEntry((await params).framework);
  if (!entry) notFound();
  return <ContentPage entry={entry} top={<PlatformTabs />} />;
}
