import { LinkStrokeIcon } from "@liteds/icons-react";
import { Kbd } from "@liteds/react/kbd";
import type { MDXComponents } from "mdx/types";
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { Callout } from "@/components/docs/callout";
import { CardGrid, DocCard } from "@/components/docs/cards";
import { CategoryList } from "@/components/docs/categories";
import { DocCode } from "@/components/docs/code";
import { Release } from "@/components/docs/release";
import { RecentlyAdded } from "@/components/pages/recently-added";
import { RequestForm } from "@/components/pages/request-form";
import { SourcesTable } from "@/components/pages/sources-table";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { headingId, textOf } from "@/lib/docs";

/** A link that leaves the site opens in a new tab and says so to screen readers. */
function A({ href = "", children, className, ...props }: ComponentProps<"a">) {
  const classes = cn("rounded-sm text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-current", className);
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener" className={classes} {...props}>
        {children}
        <span className="sr-only"> {copy.newTab}</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={classes}>
      {children}
    </NextLink>
  );
}

/** Typography of docs and legal pages (Figma Application docs frames), applied to the Markdown in every MDX file. */
const components: MDXComponents = {
  h2: ({ children, className, ...props }) => {
    const text = textOf(children);
    const id = headingId(text);
    // The link sits beside the heading (not inside it), so the heading's accessible name stays just its text.
    return (
      <div className="group mt-12 flex items-center gap-2 border-t border-line pt-8 first:mt-0">
        <h2 id={id} className={cn("scroll-mt-24 text-h2 text-fg", className)} {...props}>
          {children}
        </h2>
        <a
          href={`#${id}`}
          aria-label={`${copy.docs.anchor}: ${text}`}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 pointer-coarse:opacity-100 hover:text-link focus-visible:opacity-100"
        >
          <LinkStrokeIcon aria-hidden="true" className="size-5" />
        </a>
      </div>
    );
  },
  h3: ({ className, ...props }) => <h3 className={cn("mt-8 text-h5 font-semibold text-fg", className)} {...props} />,
  p: ({ className, ...props }) => <p className={cn("mt-5 text-body text-fg-muted", className)} {...props} />,
  ul: ({ className, ...props }) => <ul className={cn("mt-5 flex flex-col gap-2.5", className)} {...props} />,
  ol: ({ className, ...props }) => (
    <ol className={cn("mt-5 flex list-decimal flex-col gap-2.5 pl-5 text-body text-fg marker:text-fg-muted", className)} {...props} />
  ),
  li: ({ className, ...props }) => (
    <li
      className={cn(
        "text-body text-fg [ul>&]:relative [ul>&]:pl-4.5 [ul>&]:before:absolute [ul>&]:before:top-[0.6em] [ul>&]:before:left-0 [ul>&]:before:size-1.5 [ul>&]:before:rounded-full [ul>&]:before:bg-primary",
        className,
      )}
      {...props}
    />
  ),
  a: A,
  strong: ({ className, ...props }) => <strong className={cn("font-semibold text-fg", className)} {...props} />,
  code: ({ className, ...props }) => (
    <code className={cn("rounded-sm bg-muted px-1 py-0.5 font-mono text-code break-words text-fg", className)} {...props} />
  ),
  pre: DocCode,
  table: ({ className, ...props }) => (
    // Focusable so keyboard users can scroll a wide table sideways on small screens.
    <div tabIndex={0} className="mt-5 overflow-x-auto rounded-lg border border-line">
      <table className={cn("w-full border-collapse text-left text-small", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }) => (
    <th className={cn("bg-surface px-4 py-3 text-caption font-medium whitespace-nowrap text-fg-muted", className)} {...props} />
  ),
  td: ({ className, ...props }) => <td className={cn("border-t border-line px-4 py-3 text-fg-muted first:text-fg", className)} {...props} />,
  kbd: (props) => <Kbd {...props} />,
  Callout,
  CardGrid,
  DocCard,
  CategoryList,
  Release,
  Kbd,
  RequestForm,
  RecentlyAdded,
  SourcesTable,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
