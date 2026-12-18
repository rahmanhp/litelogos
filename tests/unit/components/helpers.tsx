import fs from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { Toaster } from "@/components/toast";

/** Renders inside the Toaster, like the site's layout, so toasts can be checked. */
export const renderWithToasts = (ui: ReactElement) => render(ui, { wrapper: Toaster });

/** Serves `/svg/<type>/<slug>.svg` from `logos/`, as the site does from `public/svg/`. */
export function mockLogoFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const match = String(input).match(/\/svg\/(icon|wordmark)\/([a-z0-9-]+)\.svg$/);
    if (!match) return new Response("", { status: 404 });
    const file = path.join(__dirname, "../../../logos", match[1], `${match[2]}.svg`);
    return new Response(fs.readFileSync(file, "utf8"), { status: 200 });
  });
}
