import { en as copy } from "@/content/en";
import { sources } from "@/lib/brand-server";

const LICENSE_NAMES: Record<string, string> = { "CC0-1.0": "CC0 1.0" };

/** License page: every source the logos come from, with its license and number of brands (from the manifest). */
export function SourcesTable() {
  return (
    <div tabIndex={0} className="mt-5 overflow-x-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-left text-small">
        <thead>
          <tr>
            {[copy.license.source, copy.license.license, copy.license.logos].map((label) => (
              <th key={label} className="bg-surface px-4 py-3 text-caption font-medium whitespace-nowrap text-fg-muted">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sources().map((row) => (
            <tr key={row.source}>
              <td className="border-t border-line px-4 py-3 text-fg">{row.source}</td>
              <td className="border-t border-line px-4 py-3 text-fg-muted">
                {row.license ? (LICENSE_NAMES[row.license] ?? row.license) : copy.license.owner}
              </td>
              <td className="border-t border-line px-4 py-3 text-fg-muted tabular-nums">{row.count.toLocaleString("en")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
