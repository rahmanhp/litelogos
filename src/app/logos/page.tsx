import { LogoBrowser } from "@/components/logos/logo-browser";
import { en as copy } from "@/content/en";
import { LOGOS } from "@/lib/logos";
import { pageSocial } from "@/lib/seo";

export const metadata = pageSocial(copy.browser.title(LOGOS.length), copy.browser.lead, "/logos");

export default function LogosPage() {
  return <LogoBrowser />;
}
