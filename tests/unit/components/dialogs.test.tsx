// @vitest-environment jsdom
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BundleDialog } from "@/components/logos/bundle-dialog";
import { LogoPanel } from "@/components/logos/logo-panel";
import { en } from "@/content/en";
import { bundle } from "@/lib/bundle";
import { BRAND_BY_SLUG, logoOf } from "@/lib/logos";
import { mockLogoFetch, renderWithToasts } from "./helpers";

const b = en.bundle;
const d = en.detail;

describe("BundleDialog", () => {
  beforeEach(() => bundle.clear());

  it("shows the empty state with a way to browse logos", async () => {
    renderWithToasts(<BundleDialog />);
    await userEvent.click(screen.getByRole("button", { name: en.browser.bundleCount(0) }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(b.emptyTitle)).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: b.browse })).toHaveAttribute("href", "/logos");
  });

  it("lists the logos, removes one and clears the rest only after confirming", async () => {
    const user = userEvent.setup();
    bundle.add({ slug: "github", type: "icon", mono: true });
    bundle.add({ slug: "github", type: "wordmark", mono: false });
    bundle.add({ slug: "figma", type: "icon", mono: false });
    renderWithToasts(<BundleDialog />);
    await user.click(screen.getByRole("button", { name: en.browser.bundleCount(3) }));
    const list = await screen.findByRole("list", { name: b.list });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: b.remove("Figma (Icon)") }));
    expect(bundle.get()).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: b.clear }));
    expect(bundle.get()).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: b.confirmClear(2) }));
    expect(bundle.get()).toHaveLength(0);
    expect(await screen.findByText(b.emptyTitle)).toBeInTheDocument();
  });
});

describe("LogoPanel", () => {
  const github = BRAND_BY_SLUG.get("github")!;
  let fetchSpy: ReturnType<typeof mockLogoFetch>;
  beforeEach(() => {
    fetchSpy = mockLogoFetch();
  });
  afterEach(() => fetchSpy.mockRestore());

  it("opens as a sheet on small screens with the brand's name, type and code", async () => {
    const onTypeChange = vi.fn();
    renderWithToasts(<LogoPanel logo={logoOf(github, "icon")} mono={false} onTypeChange={onTypeChange} onClose={() => {}} />);
    const sheet = await screen.findByRole("dialog", { name: github.name });
    expect(within(sheet).getByText(/GithubLogo/)).toBeInTheDocument();

    await userEvent.click(within(sheet).getByRole("radio", { name: /Wordmark/ }));
    expect(onTypeChange).toHaveBeenCalledWith("wordmark");
  });

  it("copies the SVG, in mono when asked", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    renderWithToasts(<LogoPanel logo={logoOf(github, "icon")} mono onTypeChange={() => {}} onClose={() => {}} />);
    const button = await screen.findByRole("button", { name: d.copySvg });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(writeText.mock.calls.at(-1)![0]).toContain("currentColor");
    expect(await screen.findByText(d.toastCopied(d.svg))).toBeInTheDocument();
  });

  it("closes from the sheet's close button", async () => {
    const onClose = vi.fn();
    renderWithToasts(<LogoPanel logo={logoOf(github, "icon")} mono={false} onTypeChange={() => {}} onClose={onClose} />);
    await userEvent.click(await screen.findByRole("button", { name: d.close }));
    expect(onClose).toHaveBeenCalled();
  });
});
