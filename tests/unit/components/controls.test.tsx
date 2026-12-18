// @vitest-environment jsdom
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AddToBundle } from "@/components/logos/add-to-bundle";
import { en } from "@/content/en";
import { BUNDLE_STORAGE_KEY, bundle } from "@/lib/bundle";
import { BRAND_BY_SLUG, logoOf } from "@/lib/logos";
import { renderWithToasts } from "./helpers";

const d = en.detail;
const github = BRAND_BY_SLUG.get("github")!;

describe("AddToBundle", () => {
  it("adds, switches to mono and removes, with a toast for each", async () => {
    const user = userEvent.setup();
    bundle.clear();
    const { rerender } = renderWithToasts(<AddToBundle logo={logoOf(github, "icon")} mono={false} />);

    await user.click(screen.getByRole("button", { name: d.addToBundle }));
    expect(bundle.get()).toEqual([{ slug: "github", type: "icon", mono: false }]);
    expect(JSON.parse(localStorage.getItem(BUNDLE_STORAGE_KEY) ?? "[]")).toHaveLength(1);
    expect(await screen.findByText(d.toastAdded)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: d.inBundle })).toHaveAttribute("aria-pressed", "true");

    rerender(<AddToBundle logo={logoOf(github, "icon")} mono />);
    await user.click(screen.getByRole("button", { name: d.updateInBundle }));
    expect(bundle.get()[0].mono).toBe(true);
    expect(await screen.findByText(d.toastUpdated)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: d.inBundle }));
    expect(bundle.get()).toEqual([]);
    expect(await screen.findByText(d.toastRemoved)).toBeInTheDocument();
  });

  it("keeps the icon and the wordmark of a brand as their own entries", async () => {
    const user = userEvent.setup();
    bundle.clear();
    renderWithToasts(
      <>
        <AddToBundle logo={logoOf(github, "icon")} mono={false} />
        <AddToBundle logo={logoOf(github, "wordmark")} mono={false} />
      </>,
    );
    for (const button of screen.getAllByRole("button", { name: d.addToBundle })) await user.click(button);
    expect(bundle.get().map((i) => i.type)).toEqual(["icon", "wordmark"]);
    bundle.clear();
  });

  it("never stores mono for a logo that doesn't allow it", async () => {
    const user = userEvent.setup();
    bundle.clear();
    const colorOnly = [...BRAND_BY_SLUG.values()].find((b) => !b.mono)!;
    renderWithToasts(<AddToBundle logo={logoOf(colorOnly)} mono />);
    await user.click(screen.getByRole("button", { name: d.addToBundle }));
    expect(bundle.get()[0].mono).toBe(false);
    bundle.clear();
  });
});
