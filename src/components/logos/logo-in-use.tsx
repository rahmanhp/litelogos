import { LogoImage } from "@/components/logo-image";
import { EXAMPLE } from "@/content/logo-page";
import { type Brand, logoOf } from "@/lib/logos";
import { usesOf } from "@/lib/logo-code";

/** The logo at work in a small screen: in a list, on its own, in one color and in a button. A brand without mono has no footer. */
export function LogoInUse({ brand }: { brand: Brand }) {
  const t = EXAMPLE;
  const uses = new Map(usesOf(brand).map((use) => [use.part, use]));
  const draw = (part: string, maxWidth: number) => {
    const { type, size, mono } = uses.get(part)!;
    return <LogoImage logo={logoOf(brand, type)} height={size} maxWidth={maxWidth} mono={mono} />;
  };
  return (
    <div className="w-full max-w-120 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
      <p className="border-b border-line px-4 py-3 text-body font-semibold text-fg">{t.title}</p>
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span data-part="row" className="grid size-12 shrink-0 place-items-center rounded-lg border border-line bg-surface text-fg">
          {draw("row", 40)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-small font-medium text-fg">{brand.name}</span>
          <span className="block truncate text-caption text-fg-muted">{brand.category}</span>
        </span>
        <span className="shrink-0 rounded-full bg-success-subtle px-2 py-0.5 text-caption font-medium text-success">{t.connected}</span>
      </div>
      <div className="flex flex-col items-center gap-5 px-4 py-8">
        <p className="text-small text-fg-muted">{t.works}</p>
        <span data-part="strip" role="img" aria-label={brand.name} className="grid min-h-10 place-items-center text-fg">
          {draw("strip", 240)}
        </span>
        <span data-part="button" className="inline-flex h-9 max-w-full items-center gap-2 rounded-md border border-line bg-bg px-3.5 text-small font-medium text-fg">
          {draw("button", 48)}
          <span className="truncate">{t.open(brand.name)}</span>
        </span>
      </div>
      {brand.mono && (
        <div className="flex items-center justify-center gap-3 border-t border-line bg-surface px-4 py-3 text-fg-muted">
          <span className="text-caption">{t.footer}</span>
          <span data-part="mono" role="img" aria-label={brand.name} className="inline-flex">
            {draw("mono", 120)}
          </span>
        </div>
      )}
    </div>
  );
}
