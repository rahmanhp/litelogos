"use client";

import { CancelStrokeIcon, HeartStrokeIcon, MagnifyingStrokeIcon, MenuStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { IconButton } from "@liteds/react/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@liteds/react/nav-drawer";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { en as copy } from "@/content/en";
import type { SidebarGroup, SidebarItem } from "@/lib/nav";
import { FIGMA_PLUGIN_HREF, SITE } from "@/lib/site";
import { SidebarLink, SidebarSection } from "./docs-sidebar";
import { sectionOf } from "./main-nav";
import { openSearch } from "./site-search";

/**
 * Figma `Menu open` frames (up to 1024px): the header's menu button (a cross while open) opens a drawer with search,
 * the site's pages, the Lite ecosystem and, on docs pages, the docs groups; Figma plugin and Support sit at the bottom.
 */
export function SiteMenu({ links, ecosystem, docs }: { links: SidebarItem[]; ecosystem: SidebarItem[]; docs: SidebarGroup[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const onDocs = section === "/docs";

  return (
    <NavDrawer
      open={open}
      onOpenChange={setOpen}
      title={copy.site.menu.title}
      className="flex flex-col"
      trigger={
        <NavDrawerTrigger asChild>
          <IconButton aria-label={open ? copy.site.menu.close : copy.site.menu.open} className="wide:hidden [&_svg]:size-5">
            {open ? <CancelStrokeIcon aria-hidden="true" /> : <MenuStrokeIcon aria-hidden="true" />}
          </IconButton>
        </NavDrawerTrigger>
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-6">
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            openSearch();
          }}
          className="flex h-10 w-full items-center gap-2 rounded-lg border border-line bg-bg px-3 text-small text-fg-muted transition-colors hover:border-line-strong"
        >
          <MagnifyingStrokeIcon aria-hidden="true" className="size-4" />
          {copy.site.search.open}
        </button>
        <nav aria-label={copy.site.mainNav} className="mt-4">
          <ul className="flex flex-col gap-0.5">
            {links.map((link) => (
              <li key={link.href}>
                <SidebarLink item={link} current={link.href === "/" ? pathname === "/" : sectionOf(link.href) === section} inset={false} />
              </li>
            ))}
          </ul>
        </nav>
        {onDocs ? (
          <div className="mt-4 border-t border-line pt-4">
            <ul aria-label={copy.docs.nav} className="flex flex-col gap-1">
              {docs.map((group) => (
                <SidebarSection key={group.label} label={group.label} items={group.items} pathname={pathname} />
              ))}
            </ul>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-1">
            <SidebarSection label={copy.site.footer.columns.ecosystem} items={ecosystem} pathname={pathname} external />
          </ul>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-line p-4">
        <Button asChild>
          <NextLink href={FIGMA_PLUGIN_HREF}>{copy.site.figmaPlugin}</NextLink>
        </Button>
        <Button asChild variant="secondary">
          <a href={SITE.supportUrl} target="_blank" rel="noopener">
            <HeartStrokeIcon aria-hidden="true" />
            {copy.site.footer.support}
            <span className="sr-only"> {copy.newTab}</span>
          </a>
        </Button>
      </div>
    </NavDrawer>
  );
}
