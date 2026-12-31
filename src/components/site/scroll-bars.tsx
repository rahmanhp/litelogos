"use client";

import { useEffect, useRef } from "react";
import { floatingScrollBars } from "@/lib/scroll-bars";

/** The scroll bars of the site, for every area that scrolls (`globals.css` hides those of the browser). */
export function ScrollBars() {
  const x = useRef<HTMLDivElement>(null);
  const y = useRef<HTMLDivElement>(null);
  useEffect(() => floatingScrollBars({ x: x.current!, y: y.current! }), []);

  return (
    <>
      <div ref={x} aria-hidden="true" data-scroll-bar="x" />
      <div ref={y} aria-hidden="true" data-scroll-bar="y" />
    </>
  );
}
