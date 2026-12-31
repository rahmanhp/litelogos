"use client";

import { CancelStrokeIcon, GridFourStrokeIcon, ListStrokeIcon, MagnifyingStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@liteds/react/empty-state";
import { IconButton } from "@liteds/react/icon-button";
import { Input } from "@liteds/react/input";
import { Kbd } from "@liteds/react/kbd";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { LogoImage } from "@/components/logo-image";
import NextLink from "@/components/site/link";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { BRANDS, BRAND_BY_SLUG, CATEGORIES, LOGOS, TYPES, TYPE_LABEL, logoId, logoOf, type Logo, type LogoType } from "@/lib/logos";
import { createBrandSearch } from "@/lib/search";
import { BundleDialog } from "./bundle-dialog";
import { DownloadAll } from "./download-all";
import { LogoPanel } from "./logo-panel";
import { TILE, TILE_NAME } from "./tile";

const t = copy.browser;
type View = "grid" | "list";
type TypeFilter = "all" | LogoType;
const TYPE_FILTERS: TypeFilter[] = ["all", ...TYPES];

const searchBrands = createBrandSearch(BRANDS);
const CATEGORY_NAMES = new Set(CATEGORIES.map((c) => c.name));
/** A first guess of how tall a category is, so the page keeps its length while it scrolls (the browser remembers the real one). */
const guess = (count: number, view: View) => `auto ${view === "grid" ? Math.ceil(count / 7) * 158 + 48 : count * 56 + 48}px`;

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const type = p.get("type") as TypeFilter | null;
  const category = p.get("category");
  const logo = p.get("logo");
  const [slug, logoType] = (logo ?? "").split(":") as [string, LogoType | undefined];
  const brand = BRAND_BY_SLUG.get(slug);
  return {
    query: p.get("q") ?? "",
    type: type && TYPE_FILTERS.includes(type) ? type : "all",
    category: category && CATEGORY_NAMES.has(category) ? category : null,
    selected: brand ? logoOf(brand, logoType ?? "icon").id : null,
    mono: p.get("mono") === "1",
    view: p.get("view") === "list" ? ("list" as View) : ("grid" as View),
  };
}

/**
 * Figma `Logos` (the browser): Type and Categories on the left (above 1024px; chips below it), the title, search,
 * Color/Mono and the grid in the middle, the picked logo's panel on the right. The state lives in the URL, so every
 * view can be shared; "/" focuses the search, the arrow keys move between logos and Escape closes the panel.
 */
export function LogoBrowser() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [mono, setMono] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<View>("grid");
  const [ready, setReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const deferredQuery = useDeferredValue(query);
  const q = deferredQuery.trim();

  // The page is static, so the URL can only be read after hydration; this one-time restore is intended.
  useEffect(() => {
    const s = readUrl();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from the URL after hydration
    setQuery(s.query);
    setType(s.type);
    setCategory(s.category);
    setSelected(s.selected);
    setMono(s.mono);
    setView(s.view);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (category) p.set("category", category);
    if (type !== "all") p.set("type", type);
    if (mono) p.set("mono", "1");
    if (view !== "grid") p.set("view", view);
    if (selected) p.set("logo", selected);
    const next = `${window.location.pathname}${p.size ? `?${p}` : ""}`;
    if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next + window.location.hash);
  }, [ready, query, category, type, mono, view, selected]);

  // At the end of the page the footer covers the bottom of the filters. The category list gives up that room, so Type
  // stays in place and every category can still be reached.
  useEffect(() => {
    const filters = filtersRef.current;
    const footer = document.querySelector("[data-site-footer]");
    if (!filters || !footer) return;
    const fit = () => {
      const covered = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      filters.style.setProperty("--covered", `${covered}px`);
    };
    fit();
    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    const size = new ResizeObserver(fit);
    size.observe(document.body);
    return () => {
      window.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
      size.disconnect();
    };
  }, []);

  const results: Logo[] = useMemo(() => {
    let list: Logo[];
    if (q) {
      const types = type === "all" ? TYPES : [type];
      list = searchBrands(q).flatMap((brand) => types.filter((ty) => brand.types.includes(ty)).map((ty) => logoOf(brand, ty)));
    } else {
      list = type === "all" ? LOGOS : LOGOS.filter((logo) => logo.type === type);
    }
    return category ? list.filter((logo) => logo.brand.category === category) : list;
  }, [q, type, category]);

  const counts = useMemo(() => {
    const byType = type === "all" ? LOGOS : LOGOS.filter((logo) => logo.type === type);
    const map = new Map<string, number>();
    for (const logo of byType) map.set(logo.brand.category, (map.get(logo.brand.category) ?? 0) + 1);
    return { total: byType.length, map };
  }, [type]);

  // One section per category when browsing everything, so off-screen sections skip layout and paint.
  const browsing = !q && !category;
  const chunks = useMemo(() => {
    if (q || category) return [{ key: "results", logos: results }];
    return CATEGORIES.map((c) => ({ key: c.name, logos: results.filter((logo) => logo.brand.category === c.name) }));
  }, [q, category, results]);

  const selectedLogo = selected ? (LOGOS.find((logo) => logo.id === selected) ?? null) : null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]");
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (event.key === "Escape" && !typing && selected && !document.querySelector("[role=dialog]")) {
        const id = selected;
        setSelected(null);
        requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const onGridKeyDown = (event: React.KeyboardEvent) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const tiles = Array.from(gridRef.current?.querySelectorAll<HTMLElement>("[data-id]") ?? []);
    const index = tiles.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowLeft") next = index - 1;
    if (event.key === "ArrowRight") next = index + 1;
    if (event.key === "ArrowUp") next = view === "list" ? index - 1 : (findVertical(tiles, index, -1) ?? index);
    if (event.key === "ArrowDown") next = view === "list" ? index + 1 : (findVertical(tiles, index, 1) ?? index);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tiles.length - 1;
    const target = tiles[Math.min(tiles.length - 1, Math.max(0, next))];
    target.focus();
    target.scrollIntoView({ block: "nearest" });
    if (selected) setSelected(target.dataset.id!);
  };

  // Another category starts at its first logo, right under the bar that stays.
  const pickCategory = (name: string | null) => {
    setCategory(name);
    const grid = gridRef.current;
    const bar = barRef.current;
    if (!grid || !bar) return;
    const above = grid.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 32;
    if (above < 0) window.scrollBy({ top: above, behavior: "instant" });
  };

  const clearSearch = () => {
    setQuery("");
    setCategory(null);
    setType("all");
    searchRef.current?.focus();
  };

  const summary = q ? t.forQuery(results.length, q) : category ? t.showing(results.length, category) : t.showingAll(results.length);
  const filtered = Boolean(q || category || type !== "all");

  const typeToggle = (
    <ToggleGroup
      type="single"
      value={type}
      onValueChange={(value) => value && setType(value as TypeFilter)}
      aria-label={t.type}
      className="w-full"
    >
      {TYPE_FILTERS.map((ty) => (
        <ToggleGroupItem key={ty} value={ty} className="flex-1">
          {ty === "all" ? t.allTypes : TYPE_LABEL[ty]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );

  const categoryList = [{ name: null as string | null, count: counts.total }, ...CATEGORIES.map((c) => ({ name: c.name, count: counts.map.get(c.name) ?? 0 }))];

  return (
    <div data-ready={ready || undefined} className="flex flex-1 wide:min-h-[calc(100dvh-4rem)]">
      {/* Figma `Filters`: Type stays put; only the category list scrolls. */}
      <aside
        ref={filtersRef}
        aria-label={t.filters}
        className="sticky top-16 hidden -mb-[calc(100dvh-4rem)] h-[calc(100dvh-4rem)] w-68 shrink-0 flex-col gap-6 px-5 pt-6 pb-[calc(2rem+var(--covered,0px))] wide:flex"
      >
        <div className="flex flex-col gap-2.5">
          <p className="text-caption font-medium text-fg-muted">{t.type}</p>
          {typeToggle}
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <p className="pb-2 text-caption font-medium text-fg-muted">{t.categories}</p>
          <CategoryList list={categoryList} category={category} onPick={pickCategory} spy={browsing} gridRef={gridRef} barRef={barRef} />
        </div>
      </aside>

      <main id="content" className="min-w-0 flex-1 border-line pb-16 wide:border-l">
        {/*
          Figma `Sticky (stays on scroll)`: above 1024px the heading, toolbar and meta row stay under the header while the
          grid scrolls. Below that the heading scrolls away (`contents` lets the inner block stick to <main>) and only the
          search, the category chips and the meta row stay.
        */}
        <div className="contents wide:sticky wide:top-16 wide:z-10 wide:block wide:border-b wide:border-line wide:bg-bg wide:px-8 wide:pt-8 wide:pb-4">
          <div className="px-5 pt-10 md:px-8 wide:p-0">
            <h1 className="text-h1 text-fg">{t.title(LOGOS.length)}</h1>
            <p className="mt-2 max-w-180 text-body-lg text-fg-muted">{t.lead}</p>
            <div className="mt-6 max-w-sm wide:hidden">{typeToggle}</div>
          </div>

          <div ref={barRef} className="sticky top-16 z-10 mt-6 border-b border-line bg-bg px-5 py-4 md:px-8 wide:static wide:mt-0 wide:border-0 wide:p-0 wide:pt-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative min-w-60 flex-1">
                <Input
                  ref={searchRef}
                  type="search"
                  size="lg"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  leadingIcon={<MagnifyingStrokeIcon />}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchLabel}
                  className="[&_input]:h-10 [&_input]:pr-11 [&_input::-webkit-search-cancel-button]:hidden"
                />
                <span className="absolute top-1/2 right-2 -translate-y-1/2">
                  {query ? (
                    <IconButton variant="ghost" size="sm" aria-label={t.clearSearch} onClick={() => setQuery("")} className="size-7">
                      <CancelStrokeIcon aria-hidden="true" />
                    </IconButton>
                  ) : (
                    <Kbd size="sm" aria-hidden="true" className="mr-1 hidden kbd:inline-flex">
                      /
                    </Kbd>
                  )}
                </span>
              </div>
              <ToggleGroup
                type="single"
                value={mono ? "mono" : "color"}
                onValueChange={(value) => value && setMono(value === "mono")}
                aria-label={t.colorMode}
                className="h-10"
              >
                <ToggleGroupItem value="color">{t.color}</ToggleGroupItem>
                <ToggleGroupItem value="mono">{t.mono}</ToggleGroupItem>
              </ToggleGroup>
              <Button variant="secondary" asChild className="h-10">
                <NextLink href="/request-a-logo">
                  <PlusStrokeIcon aria-hidden="true" />
                  {t.request}
                </NextLink>
              </Button>
            </div>

            <div className="mt-4 wide:hidden">
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:-mx-8 md:px-8">
                {categoryList.map((c) => (
                  <button
                    key={c.name ?? "all"}
                    type="button"
                    onClick={() => pickCategory(c.name)}
                    aria-pressed={category === c.name}
                    className="h-8 shrink-0 rounded-full border border-line px-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-link aria-pressed:bg-primary-subtle aria-pressed:text-link"
                  >
                    {c.name ?? t.allLogos}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 wide:mt-6">
              <p className="text-small text-fg-muted" aria-live="polite">
                {summary}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {filtered && (
                  <Button variant="ghost" onClick={clearSearch} className="text-link">
                    {t.clearFilters}
                  </Button>
                )}
                <BundleDialog />
                <DownloadAll />
                <ToggleGroup type="single" value={view} onValueChange={(value) => value && setView(value as View)} aria-label={t.view}>
                  <ToggleGroupItem value="grid" aria-label={t.grid}>
                    <GridFourStrokeIcon aria-hidden="true" className="size-4 sm:hidden" />
                    <span className="max-sm:hidden">{t.grid}</span>
                  </ToggleGroupItem>
                  <ToggleGroupItem value="list" aria-label={t.list}>
                    <ListStrokeIcon aria-hidden="true" className="size-4 sm:hidden" />
                    <span className="max-sm:hidden">{t.list}</span>
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 md:px-8">
          {results.length === 0 ? (
            <EmptyState className="mt-6 py-16">
              <EmptyStateIcon>
                <MagnifyingStrokeIcon />
              </EmptyStateIcon>
              <EmptyStateTitle>{q ? t.empty.title(q) : t.empty.titleNoQuery}</EmptyStateTitle>
              <EmptyStateDescription>{t.empty.text}</EmptyStateDescription>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                <Button onClick={clearSearch}>{t.empty.clear}</Button>
                <Button variant="secondary" asChild>
                  <NextLink href={q ? `/request-a-logo?name=${encodeURIComponent(q)}` : "/request-a-logo"}>{t.empty.request}</NextLink>
                </Button>
              </div>
            </EmptyState>
          ) : (
            <div ref={gridRef} onKeyDown={onGridKeyDown} aria-label={t.results} role="region" className="mt-4">
              {chunks.map(
                (chunk) =>
                  chunk.logos.length > 0 && (
                    <section
                      key={chunk.key}
                      data-category={browsing ? chunk.key : undefined}
                      className={cn("[content-visibility:auto]", browsing && "pt-6 pb-4")}
                      style={{ containIntrinsicSize: guess(chunk.logos.length, view) }}
                    >
                      {browsing && (
                        <h2 className="flex items-baseline gap-2 pb-4 text-h5 text-fg">
                          {chunk.key}
                          <span className="text-small font-normal text-fg-muted tabular-nums">{chunk.logos.length}</span>
                        </h2>
                      )}
                      <ul
                        className={
                          view === "grid"
                            ? "grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-2 md:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]"
                            : "flex flex-col"
                        }
                      >
                        {chunk.logos.map((logo) => (
                          <li key={logo.id}>
                            <LogoTile
                              logo={logo}
                              view={view}
                              mono={mono}
                              showType={type === "all"}
                              selected={selected === logo.id}
                              onSelect={() => setSelected(selected === logo.id ? null : logo.id)}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ),
              )}
            </div>
          )}
        </div>
      </main>

      {selectedLogo && (
        <LogoPanel
          logo={selectedLogo}
          mono={mono}
          onTypeChange={(ty) => setSelected(logoId(selectedLogo.brand.slug, ty))}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

/**
 * The categories in the filters. While all logos show, it marks the category that is on the screen. That mark lives here,
 * so scrolling never renders the logos again.
 */
function CategoryList({
  list,
  category,
  onPick,
  spy,
  gridRef,
  barRef,
}: {
  list: { name: string | null; count: number }[];
  category: string | null;
  onPick: (name: string | null) => void;
  spy: boolean;
  gridRef: React.RefObject<HTMLDivElement | null>;
  barRef: React.RefObject<HTMLDivElement | null>;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState<string | null>(null);

  useEffect(() => {
    if (!spy) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      const line = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 80;
      let current: string | null = null;
      for (const section of gridRef.current?.querySelectorAll<HTMLElement>("[data-category]") ?? []) {
        if (section.getBoundingClientRect().top > line) break;
        current = section.dataset.category!;
      }
      setSeen(window.scrollY > 0 ? current : null);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [spy, gridRef, barRef]);

  // Keeps the marked category in sight by moving the list only, never the page.
  useEffect(() => {
    const items = listRef.current;
    if (!items || !spy) return;
    const box = items.getBoundingClientRect();
    const mark = (seen ? items.querySelector("[data-seen]") : items.firstElementChild)?.getBoundingClientRect();
    if (!mark) return;
    if (mark.top < box.top) items.scrollTop -= box.top - mark.top + 8;
    else if (mark.bottom > box.bottom) items.scrollTop += mark.bottom - box.bottom + 8;
  }, [seen, spy]);

  return (
    <ul ref={listRef} className="-mx-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain px-1 py-0.5">
      {list.map((c) => (
        <li key={c.name ?? "all"}>
          <button
            type="button"
            onClick={() => onPick(c.name)}
            aria-current={category === c.name ? "true" : undefined}
            data-seen={(spy && c.name !== null && c.name === seen) || undefined}
            className="flex h-9 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current]:bg-primary-subtle aria-[current]:text-link data-seen:bg-muted data-seen:text-fg"
          >
            <span className="truncate">{c.name ?? t.allLogos}</span>
            <span className="text-caption tabular-nums">{c.count.toLocaleString("en-US")}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function findVertical(tiles: HTMLElement[], index: number, dir: 1 | -1) {
  const current = tiles[index].getBoundingClientRect();
  let best: number | null = null;
  let bestY = dir > 0 ? Infinity : -Infinity;
  let bestDx = Infinity;
  for (let i = 0; i < tiles.length; i++) {
    const r = tiles[i].getBoundingClientRect();
    if (dir > 0 ? r.top <= current.top + 1 : r.top >= current.top - 1) continue;
    const closerRow = dir > 0 ? r.top < bestY - 1 : r.top > bestY + 1;
    const dx = Math.abs(r.left - current.left);
    if (closerRow || (Math.abs(r.top - bestY) <= 1 && dx < bestDx)) {
      best = i;
      bestY = r.top;
      bestDx = dx;
    }
  }
  return best;
}

function LogoTile({
  logo,
  view,
  mono,
  showType,
  selected,
  onSelect,
}: {
  logo: Logo;
  view: View;
  mono: boolean;
  showType: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const label = showType && logo.type === "wordmark" ? t.tileLabel(logo.brand.name, TYPE_LABEL[logo.type]) : logo.brand.name;
  if (view === "list") {
    return (
      <button
        type="button"
        data-id={logo.id}
        onClick={onSelect}
        aria-pressed={selected}
        className="flex h-14 w-full scroll-mt-96 items-center gap-4 rounded-md border border-transparent px-3 text-left text-fg transition-colors hover:bg-muted aria-pressed:border-link aria-pressed:bg-primary-subtle"
      >
        <span className="grid h-10 w-24 shrink-0 place-items-center">
          <LogoImage logo={logo} height={logo.type === "icon" ? 28 : 20} maxWidth={96} mono={mono} />
        </span>
        <span className="min-w-0 flex-1 truncate text-small font-medium">{logo.brand.name}</span>
        <span className="hidden w-24 truncate text-caption text-fg-muted sm:block">{TYPE_LABEL[logo.type]}</span>
        <span className="hidden w-40 truncate font-mono text-caption text-fg-muted md:block">{logo.brand.slug}</span>
        <span className="hidden w-36 truncate text-caption text-fg-muted lg:block">{logo.brand.category}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      data-id={logo.id}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={t.tileLabel(logo.brand.name, TYPE_LABEL[logo.type])}
      title={logo.brand.name}
      className={cn(TILE, "group scroll-mt-96 aria-pressed:border-link aria-pressed:bg-primary-subtle")}
    >
      <span className="grid h-18 w-full place-items-center">
        <LogoImage logo={logo} height={logo.type === "icon" ? 48 : 32} maxWidth={96} mono={mono} />
      </span>
      <span className={cn(TILE_NAME, "group-aria-pressed:text-link")}>{label}</span>
    </button>
  );
}
