"use client";

import { CheckStrokeIcon, ShoppingBagStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";
import { BUNDLE_MAX, bundle, useBundle } from "@/lib/bundle";
import type { Logo } from "@/lib/logos";

const t = copy.detail;

/** Adds the logo (color or mono) to the bundle, updates it when it's already there in the other version, or removes it. */
export function AddToBundle({ logo, mono, className }: { logo: Logo; mono: boolean; className?: string }) {
  const toast = useToast();
  const items = useBundle();
  const wantMono = mono && logo.brand.mono;
  const current = items.find((item) => item.slug === logo.brand.slug && item.type === logo.type);
  const state = !current ? "add" : current.mono === wantMono ? "remove" : "update";

  const onClick = () => {
    if (state === "remove") {
      bundle.remove(logo.brand.slug, logo.type);
      toast.show(t.toastRemoved);
    } else if (!bundle.add({ slug: logo.brand.slug, type: logo.type, mono: wantMono })) {
      toast.show(t.toastFull(BUNDLE_MAX), "danger");
    } else {
      toast.show(state === "add" ? t.toastAdded : t.toastUpdated);
    }
  };

  return (
    <Button variant="secondary" aria-pressed={state === "remove"} onClick={onClick} className={className}>
      {state === "remove" ? <CheckStrokeIcon aria-hidden="true" /> : <ShoppingBagStrokeIcon aria-hidden="true" />}
      {state === "add" ? t.addToBundle : state === "update" ? t.updateInBundle : t.inBundle}
    </Button>
  );
}
