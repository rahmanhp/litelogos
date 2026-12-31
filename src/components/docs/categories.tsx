import NextLink from "@/components/site/link";
import { CATEGORIES } from "@/lib/logos";

/** Every category with its logo count, each linking to the logo browser filtered to it. */
export function CategoryList() {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {CATEGORIES.map((category) => (
        <li key={category.name}>
          <NextLink
            href={`/logos?category=${encodeURIComponent(category.name)}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-small text-fg transition-colors hover:border-line-strong hover:bg-muted"
          >
            {category.name}
            <span className="text-caption text-fg-muted">{category.count}</span>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
