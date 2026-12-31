/**
 * What each version brings, in a few plain words, for the section on Home. The versions and their dates come from
 * `CHANGELOG.md`, which has every change; a unit test fails when a version there has no entry here.
 */
export const HIGHLIGHTS: Record<string, { title: string; text: string }> = {
  "0.0.3": { title: "Logos for apps", text: "Packages for iOS, macOS, Android and Windows, and a page for every logo with a preview, code for each platform and a prompt for AI agents." },
  "0.0.2": { title: "Easier to install, easier to ask", text: "Install commands for npm, pnpm, yarn and bun, and a place to ask questions on every docs page." },
  "0.0.1": { title: "Smoother on phones", text: "Search and the menu no longer open the keyboard by themselves, and logos keep their space while they load." },
  "0.0.0": { title: "The first release", text: "2,516 logos from 1,981 brands, with a logo browser, docs, packages for seven frameworks and a page for every brand." },
};
