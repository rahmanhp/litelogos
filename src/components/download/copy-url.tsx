"use client";

import { CopyStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { useToast } from "@/components/toast";
import { en as copy } from "@/content/en";

/** "Copy URL" on the CDN card. */
export function CopyUrl({ url }: { url: string }) {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        navigator.clipboard.writeText(url).then(
          () => toast.show(copy.detail.toastCopied("URL")),
          () => toast.show(copy.detail.clipboardFailed, "danger"),
        )
      }
    >
      <CopyStrokeIcon aria-hidden="true" />
      {copy.download.cdn.copy}
    </Button>
  );
}
