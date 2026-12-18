"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(width > 64rem)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** True above 1024px (Tailwind's `wide:`), where panels sit inline instead of in a sheet. False on the server. */
export function useWide() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
