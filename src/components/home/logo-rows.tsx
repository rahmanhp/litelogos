"use client";

import { PauseStrokeIcon, PlayStrokeIcon } from "@liteds/icons-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@liteds/react/tooltip";
import { useEffect, useRef, useState, type ComponentProps, type FocusEvent, type KeyboardEvent } from "react";
import { LogoImage } from "@/components/logo-image";
import Link from "@/components/site/link";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { LOGOS, type Logo } from "@/lib/logos";

const t = copy.home.rows;

/** The three rows: icons, wordmarks and icons in mono. A wordmark tile is twice as wide, so its row needs fewer. */
const ROWS = [
  { id: "icon", count: 22, tile: "w-20 md:w-28", height: 48, maxWidth: 56, mono: false, fits: (logo: Logo) => logo.type === "icon" },
  { id: "wordmark", count: 13, tile: "w-40 md:w-56", height: 32, maxWidth: 128, mono: false, fits: (logo: Logo) => logo.type === "wordmark" },
  { id: "mono", count: 22, tile: "w-20 md:w-28", height: 48, maxWidth: 56, mono: true, fits: (logo: Logo) => logo.type === "icon" && logo.brand.mono },
];

/** `count` logos of a list, each once, in a random order. */
function draw<T>(list: T[], count: number) {
  const rest = [...list];
  return Array.from({ length: Math.min(count, rest.length) }, () => rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
}

/** Left and Right, Home and End move through the logos of a row, so a row is one stop for Tab and not twenty. */
function moveInRow(event: KeyboardEvent<HTMLElement>) {
  const links = [...event.currentTarget.querySelectorAll<HTMLElement>("li:not([aria-hidden]) a")];
  const at = links.indexOf(document.activeElement as HTMLElement);
  const last = links.length - 1;
  const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at <= 0 ? last : at - 1, Home: 0, End: last }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  links[to].focus({ preventScroll: true });
}

/** The keyboard stops at a logo that may be out of sight: its row stands still with that logo in the middle, until the focus leaves the row. */
function showInRow(event: FocusEvent<HTMLElement>) {
  if (!event.target.matches(":focus-visible")) return;
  const row = event.currentTarget;
  row.style.animation = "none";
  row.style.transform = "none";
  const box = row.parentElement!.getBoundingClientRect();
  const tile = event.target.getBoundingClientRect();
  row.style.transform = `translateX(${Math.min(0, box.left + box.width / 2 - tile.left - tile.width / 2)}px)`;
}
function letGo(event: FocusEvent<HTMLElement>) {
  if (event.currentTarget.contains(event.relatedTarget)) return;
  event.currentTarget.style.animation = "";
  event.currentTarget.style.transform = "";
}

/** A link with its name in a tooltip. The page scrolling to a link with the keyboard focus does not close it; Escape does. */
function NamedLink({ name, ...link }: ComponentProps<typeof Link> & { name: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <Tooltip open={open} onOpenChange={(next) => setOpen(next || Boolean(ref.current?.matches(":focus-visible")))}>
      <TooltipTrigger asChild>
        <Link ref={ref} aria-label={name} onKeyDown={(event) => event.key === "Escape" && setOpen(false)} {...link} />
      </TooltipTrigger>
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Three rows, moving without an end: the first and the last one way, the middle one the other. The logos and the
 * directions are picked at random on every visit. The page is static, so it comes with empty tiles that stand still; the
 * rows set off when the logos fade in, and nothing jumps. They rest under the pointer and with Reduce Motion. A logo shows
 * its name on hover and focus, and opens its own page.
 */
export function LogoRows() {
  const [pick, setPick] = useState<{ rows: Logo[][]; flip: boolean } | null>(null);
  const [paused, setPaused] = useState(false);
  /** The logo of each row that Tab stops at. */
  const [stops, setStops] = useState(() => ROWS.map(() => 0));

  useEffect(() => {
    // The logos differ on every visit, so they can only be picked in the browser, once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPick({ rows: ROWS.map(({ fits, count }) => draw(LOGOS.filter(fits), count)), flip: Math.random() < 0.5 });
  }, []);

  return (
    <div className="relative overflow-clip rounded-xl border border-line bg-surface py-4 shadow-md md:py-6" data-logo-rows={pick ? "on" : undefined}>
      <p className="sr-only">{t.label}</p>
      <TooltipProvider disableHoverableContent>
        <div className="flex flex-col gap-2 md:gap-3">
          {ROWS.map(({ id, count, tile, height, maxWidth, mono }, row) => (
            <ul
              key={id}
              aria-label={t.names[row]}
              onKeyDown={moveInRow}
              onFocus={showInRow}
              onBlur={letGo}
              className="logo-row flex w-max"
              data-back={(row === 1) !== Boolean(pick?.flip) || undefined}
              style={{ animationPlayState: paused ? "paused" : undefined }}
            >
              {/* Twice the same logos: when the first half has left, the row starts over without a seam. */}
              {Array.from({ length: count * 2 }, (_, i) => {
                const logo = pick?.rows[row][i % count];
                const box = cn("grid h-20 place-items-center rounded-lg border border-line bg-bg text-fg md:h-28", tile);
                const copyOf = i >= count;
                return (
                  <li key={i} aria-hidden={copyOf || !logo || undefined} className="pr-2 md:pr-3">
                    {logo ? (
                      <NamedLink
                        href={`/logos/${logo.brand.slug}`}
                        name={logo.brand.name}
                        tabIndex={!copyOf && stops[row] === i ? 0 : -1}
                        onFocus={() => {
                          if (!copyOf) setStops((now) => now.map((stop, n) => (n === row ? i : stop)));
                        }}
                        draggable={false}
                        className={cn(box, "transition-colors hover:border-line-strong hover:bg-muted")}
                      >
                        <span data-logo="" className="inline-flex max-md:scale-80">
                          <LogoImage logo={logo} height={height} maxWidth={maxWidth} mono={mono} eager />
                        </span>
                      </NamedLink>
                    ) : (
                      <div className={box} />
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </TooltipProvider>
      {/* For the keyboard, which has no pointer to rest on the rows: seen only while it has the focus. */}
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        className="sr-only right-3 bottom-3 inline-flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 text-small text-fg focus-visible:not-sr-only focus-visible:absolute! focus-visible:inline-flex focus-visible:h-9 focus-visible:px-3"
      >
        {paused ? <PlayStrokeIcon aria-hidden="true" className="size-4" /> : <PauseStrokeIcon aria-hidden="true" className="size-4" />}
        {paused ? t.play : t.pause}
      </button>
    </div>
  );
}
