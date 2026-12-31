"use client";

import { ArrowRightStrokeIcon, FileStrokeIcon, FolderStrokeIcon, HashtagStrokeIcon, MagnifyingStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@liteds/react/command";
import { DialogOverlay } from "@liteds/react/dialog";
import { iconButtonVariants } from "@liteds/react/icon-button";
import { Kbd } from "@liteds/react/kbd";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useEffect, useMemo, useState } from "react";
import { LogoImage } from "@/components/logo-image";
import type { SearchPage } from "@/app/search.json/route";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import { BRANDS, CATEGORIES, logoOf } from "@/lib/logos";
import { createBrandSearch } from "@/lib/search";
import { Shortcut } from "./shortcut";

const t = copy.site.search;
/** Rows with a second line (a trail or a count) grow past the 32px menu row, so the two lines never overlap. */
const TWO_LINE = "h-auto min-h-8 py-1.5";
const OPEN_EVENT = "liteds:open-search";
/** Logos shown in the dialog's logo row; "See all" opens the rest in the logo browser. */
const LOGO_LIMIT = 12;

const searchBrands = createBrandSearch(BRANDS);

/** Opens the search dialog from anywhere (the menu drawer's search field, the 404 page). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * Figma `Search`: the header field (256px above 1024px, an icon button below) opens a dialog over logos and pages, also
 * with ⌘K or Ctrl+K. Logos show as a row of tiles with the match count; matching categories, pages and their sections
 * (`## ` headings) below, then "Request a logo". The list of pages loads when it first opens.
 */
export function SiteSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<SearchPage[] | null>(null);

  useEffect(() => {
    if (!open || pages) return;
    let current = true;
    fetch("/search.json")
      .then((response) => response.json())
      .then((list: SearchPage[]) => current && setPages(list))
      // Offline: the next time it opens tries again.
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [open, pages]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  const q = query.trim().toLowerCase();
  const brands = useMemo(() => (q ? searchBrands(q) : []), [q]);
  const categories = useMemo(() => (q ? CATEGORIES.filter((category) => category.name.toLowerCase().includes(q)) : []), [q]);
  const results = useMemo(() => {
    if (!pages) return [];
    if (!q) return pages.map((page) => ({ ...page, hits: [] as SearchPage["sections"] }));
    return pages.flatMap((page) => {
      const own = `${page.label} ${page.trail}`.toLowerCase().includes(q);
      const hits = page.sections.filter((section) => section.label.toLowerCase().includes(q));
      return own || hits.length ? [{ ...page, hits }] : [];
    });
  }, [q, pages]);
  const total = brands.length + categories.length + results.reduce((sum, page) => sum + 1 + page.hits.length, 0);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-keyshortcuts="Meta+K Control+K"
        className={cn(
          iconButtonVariants({ variant: "ghost", size: "md" }),
          "[&_svg]:size-5 wide:w-64 wide:justify-start wide:gap-2 wide:rounded-lg wide:border wide:border-line wide:bg-surface wide:pr-1.5 wide:pl-3 wide:text-small wide:text-fg-muted wide:hover:border-line-strong wide:hover:bg-surface wide:[&_svg]:size-4",
        )}
      >
        <MagnifyingStrokeIcon aria-hidden="true" />
        <span className="sr-only wide:not-sr-only wide:flex-1 wide:text-left">{t.open}</span>
        <span className="hidden wide:contents">
          <Shortcut keys="mod+K" />
        </span>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={focusFieldWithKeyboardOnly}
          className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-160 -translate-x-1/2 outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out"
        >
          <DialogPrimitive.Title className="sr-only">{t.dialog}</DialogPrimitive.Title>
          <Command className="shadow-lg" shouldFilter={false} loop>
            <CommandInput placeholder={t.placeholder} aria-label={t.label} value={query} onValueChange={setQuery} />
            <CommandList className="max-h-[min(28rem,60vh)] overscroll-contain">
              {pages && <CommandEmpty>{t.empty}</CommandEmpty>}
              {brands.length > 0 && (
                <CommandGroup heading={`${t.logos} · ${t.matches(brands.length)}`}>
                  <div className="flex flex-wrap gap-1 px-1 pb-1">
                    {brands.slice(0, LOGO_LIMIT).map((brand) => (
                      <CommandItem
                        key={brand.slug}
                        value={`logo:${brand.slug}`}
                        onSelect={() => go(`/logos/${brand.slug}`)}
                        aria-label={brand.name}
                        title={brand.name}
                        className="size-11 justify-center rounded-md border border-line p-0"
                      >
                        <LogoImage logo={logoOf(brand)} height={20} maxWidth={28} />
                      </CommandItem>
                    ))}
                  </div>
                  <CommandItem value="logo:all" onSelect={() => go(`/logos?q=${encodeURIComponent(query.trim())}`)}>
                    <MagnifyingStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                    <span className="flex-1">{t.seeAll(brands.length)}</span>
                    <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-subtle" />
                  </CommandItem>
                </CommandGroup>
              )}
              {categories.length + results.length > 0 && (
                <CommandGroup heading={t.pages}>
                  {categories.map((category) => (
                    <CommandItem key={category.name} value={`category:${category.name}`} onSelect={() => go(`/logos?category=${encodeURIComponent(category.name)}`)} className={TWO_LINE}>
                      <FolderStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                      <span className="flex flex-1 flex-col">
                        <span>{category.name}</span>
                        <span className="text-caption text-fg-muted">{t.category(category.count)}</span>
                      </span>
                    </CommandItem>
                  ))}
                  {results.map((page) => (
                    <div key={page.href} className="contents">
                      <CommandItem value={`page:${page.href}`} onSelect={() => go(page.href)} className={TWO_LINE}>
                        <FileStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                        <span className="flex flex-1 flex-col">
                          <span>{page.label}</span>
                          {page.trail && <span className="text-caption text-fg-muted">{page.trail}</span>}
                        </span>
                      </CommandItem>
                      {page.hits.map((section) => (
                        <CommandItem key={section.id} value={`section:${page.href}#${section.id}`} onSelect={() => go(`${page.href}#${section.id}`)} className={TWO_LINE}>
                          <HashtagStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                          <span className="flex flex-1 flex-col">
                            <span>{section.label}</span>
                            <span className="text-caption text-fg-muted">
                              {[page.trail, page.label].filter(Boolean).join(" › ")}
                            </span>
                          </span>
                        </CommandItem>
                      ))}
                    </div>
                  ))}
                </CommandGroup>
              )}
              {q && (
                <CommandGroup>
                  <CommandItem value="request" onSelect={() => go(`/request-a-logo?name=${encodeURIComponent(query.trim())}`)} className={TWO_LINE}>
                    <PlusStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
                    <span className="flex flex-1 flex-col">
                      <span>{t.request.title}</span>
                      <span className="text-caption text-fg-muted">{t.request.text}</span>
                    </span>
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
            <div aria-hidden="true" className={cn("items-center gap-4 border-t border-line px-4 py-2.5 text-caption text-fg-muted", q ? "flex" : "hidden kbd:flex")}>
              <span className="hidden items-center gap-1.5 kbd:flex">
                <Kbd>↑↓</Kbd>
                {t.move}
              </span>
              <span className="hidden items-center gap-1.5 kbd:flex">
                <Kbd>↵</Kbd>
                {t.openItem}
              </span>
              <span className="hidden items-center gap-1.5 kbd:flex">
                <Kbd>Esc</Kbd>
                {t.close}
              </span>
              {q && <span className="ml-auto">{t.results(total)}</span>}
            </div>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
