"use client";

import { PauseStrokeIcon, PlayStrokeIcon } from "@liteds/icons-react";
import { useEffect, useState } from "react";
import { LogoImage } from "@/components/logo-image";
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

/**
 * Three rows, moving without an end: the first and the last one way, the middle one the other. The logos and the
 * directions are picked at random on every visit. The page is static, so it comes with empty tiles that stand still; the
 * rows set off when the logos fade in, and nothing jumps. They rest under the pointer and with Reduce Motion.
 */
export function LogoRows() {
  const [pick, setPick] = useState<{ rows: Logo[][]; flip: boolean } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // The logos differ on every visit, so they can only be picked in the browser, once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPick({ rows: ROWS.map(({ fits, count }) => draw(LOGOS.filter(fits), count)), flip: Math.random() < 0.5 });
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-surface py-4 shadow-md md:py-6" data-logo-rows={pick ? "on" : undefined}>
      <p className="sr-only">{t.label}</p>
      <div aria-hidden="true" className="flex flex-col gap-2 mask-x-from-85% md:gap-3">
        {ROWS.map(({ id, count, tile, height, maxWidth, mono }, row) => (
          <div
            key={id}
            className="logo-row flex w-max"
            data-back={(row === 1) !== Boolean(pick?.flip) || undefined}
            style={{ animationPlayState: paused ? "paused" : undefined }}
          >
            {/* Twice the same logos: when the first half has left, the row starts over without a seam. */}
            {Array.from({ length: count * 2 }, (_, i) => (
              <div key={i} className="pr-2 md:pr-3">
                <div className={cn("grid h-20 place-items-center rounded-lg border border-line bg-bg text-fg md:h-28", tile)}>
                  {pick && (
                    <span data-logo="" className="inline-flex max-md:scale-80">
                      <LogoImage logo={pick.rows[row][i % count]} height={height} maxWidth={maxWidth} mono={mono} eager />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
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
