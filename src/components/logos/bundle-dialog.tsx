"use client";

import { DownloadSimpleStrokeIcon, ShoppingBagStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@liteds/react/dialog";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@liteds/react/empty-state";
import { IconButton } from "@liteds/react/icon-button";
import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import NextLink from "@/components/site/link";
import { useEffect, useState } from "react";
import { LogoImage } from "@/components/logo-image";
import { en as copy } from "@/content/en";
import { bundle, useBundle, type BundleItem } from "@/lib/bundle";
import { LOGO_BY_ID, TYPE_LABEL, logoId } from "@/lib/logos";
import { themeInk } from "./use-logo-actions";

const t = copy.bundle;

/**
 * Figma `Bundle`: the toolbar button with the count, and the dialog to review the logos picked one by one (each in
 * color or mono), switch them and download them as one ZIP. Built in the browser; nothing is sent anywhere.
 */
export function BundleDialog() {
  const items = useBundle();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const count = items.length;

  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const download = async () => {
    setError(false);
    setBusy(t.preparing);
    try {
      const { downloadBundle } = await import("@/lib/bundle-zip");
      await downloadBundle(items, themeInk(), (done, total) => setBusy(t.progress(done, total)));
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" aria-label={copy.browser.bundleCount(count)}>
          <ShoppingBagStrokeIcon aria-hidden="true" />
          {copy.browser.bundle}
          {count > 0 && (
            <Badge size="sm" data-testid="bundle-count" aria-hidden="true" className="tabular-nums">
              {count}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent size="lg" closeLabel={t.close}>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          {count > 0 && <DialogDescription>{t.summary(count)}</DialogDescription>}
        </DialogHeader>

        {count === 0 ? (
          <EmptyState>
            <EmptyStateIcon>
              <ShoppingBagStrokeIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>{t.emptyTitle}</EmptyStateTitle>
            <EmptyStateDescription>{t.empty}</EmptyStateDescription>
            <Button asChild>
              <NextLink href="/logos" onClick={() => setOpen(false)}>
                {t.browse}
              </NextLink>
            </Button>
          </EmptyState>
        ) : (
          <>
            <ul aria-label={t.list} className="min-h-0 flex-1 divide-y divide-line overflow-y-auto rounded-lg border border-line">
              {items.map((item) => (
                <BundleRow key={`${item.slug}:${item.type}`} item={item} />
              ))}
            </ul>
            {error && (
              <p role="alert" className="text-small text-danger">
                {t.failed}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="secondary"
                onClick={() => (confirmClear ? (bundle.clear(), setConfirmClear(false)) : setConfirmClear(true))}
              >
                {confirmClear ? t.confirmClear(count) : t.clear}
              </Button>
              <Button onClick={download} disabled={Boolean(busy)}>
                <DownloadSimpleStrokeIcon aria-hidden="true" />
                {busy ?? t.download}
              </Button>
            </div>
            <p className="text-caption text-fg-muted">{t.note}</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function BundleRow({ item }: { item: BundleItem }) {
  const logo = LOGO_BY_ID.get(logoId(item.slug, item.type))!;
  const name = `${logo.brand.name} (${TYPE_LABEL[item.type]})`;
  return (
    <li className="flex items-center gap-3 p-3 sm:px-4">
      <span className="grid h-10 w-16 shrink-0 place-items-center rounded-md border border-line bg-bg px-1.5 text-fg">
        <LogoImage logo={logo} height={item.type === "icon" ? 24 : 16} maxWidth={52} mono={item.mono} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-medium text-fg">{logo.brand.name}</p>
        <p className="truncate text-caption text-fg-muted">
          {TYPE_LABEL[item.type]} · {item.mono ? t.mono : t.color}
        </p>
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        value={item.mono ? "mono" : "color"}
        onValueChange={(value) => value && bundle.setMono(item.slug, item.type, value === "mono")}
        aria-label={t.versionOf(name)}
      >
        <ToggleGroupItem value="color">{t.color}</ToggleGroupItem>
        <ToggleGroupItem value="mono" disabled={!logo.brand.mono} title={logo.brand.mono ? undefined : copy.detail.noMono}>
          {t.mono}
        </ToggleGroupItem>
      </ToggleGroup>
      <IconButton variant="ghost" size="sm" aria-label={t.remove(name)} onClick={() => bundle.remove(item.slug, item.type)}>
        <TrashStrokeIcon aria-hidden="true" />
      </IconButton>
    </li>
  );
}
