import Link from "next/link";
import { ArrowLineUpRightIcon } from "lite-icons-react";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
      <Link href="/" className="rounded-md text-[15px] font-semibold tracking-[-0.01em] text-fg">
        {SITE.name}
      </Link>
      <span className="inline-flex h-6 items-center rounded-full border border-line px-2 text-[11px] font-medium text-fg-muted">
        Coming soon
      </span>
    </header>
  );
}

/** Lite family links. A project without a public URL yet is shown as "Soon". */
export function FamilyLinks() {
  const items = [
    { name: "Lite Icons", href: SITE.family.liteIcons, note: "Free SVG icons in three styles" },
    { name: "Lite UI", href: SITE.family.liteUi, note: "The design system behind the Lite family" },
  ];
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.name}>
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener"
              className="group flex h-full items-start justify-between gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-muted"
            >
              <span>
                <span className="block text-[14px] font-medium text-fg">{item.name}</span>
                <span className="mt-1 block text-[13px] text-fg-muted">{item.note}</span>
              </span>
              <ArrowLineUpRightIcon size={18} className="mt-0.5 shrink-0 text-fg-subtle transition-colors group-hover:text-fg" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <div className="flex h-full items-start justify-between gap-3 rounded-xl border border-line p-4">
              <span>
                <span className="block text-[14px] font-medium text-fg">{item.name}</span>
                <span className="mt-1 block text-[13px] text-fg-muted">{item.note}</span>
              </span>
              <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[11px] font-medium text-fg-muted">Soon</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-8 text-[13px] text-fg-subtle sm:px-6">
        <p className="max-w-[720px]">
          All logos are trademarks of their respective owners. Lite Logos provides them for convenience and
          identification only; no endorsement is implied. Check each brand’s guidelines before use.
        </p>
        <p>
          © {year} {SITE.name} · Created by {SITE.authorFullName}
        </p>
      </div>
    </footer>
  );
}
