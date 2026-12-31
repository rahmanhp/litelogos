import { describe, expect, it } from "vitest";
import { HIGHLIGHTS } from "@/content/whats-new";
import { getReleases } from "@/lib/changelog";
import { SITE } from "@/lib/site";

describe("What’s new on Home", () => {
  it("has a highlight for every version in the changelog, newest first", () => {
    const releases = getReleases();
    expect(releases[0]!.version).toBe(SITE.version);
    expect(Object.keys(HIGHLIGHTS)).toEqual(releases.map(({ version }) => version));
  });
});
