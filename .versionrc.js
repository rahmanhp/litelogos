// Version bumps for `release` (commit-and-tag-version). Every published version moves together: the site
// (package.json, the lockfile, src/lib/site.ts with `releaseDate` set to today in Asia/Jakarta) and the seven npm
// packages. CHANGELOG.md is written by hand.
// No local tag: cloud sessions can't push tags, so the "Tag releases" workflow tags `chore(release): x.y.z` commits
// once `main` is pushed.
const updater = require.resolve("./scripts/version-file.js");
const PACKAGES = ["logos", "logos-react", "logos-vue", "logos-react-native", "logos-svelte", "logos-astro", "logos-angular"];

module.exports = {
  skip: {
    changelog: true,
    tag: true,
  },
  scripts: {
    prebump: "node scripts/prebump.js",
  },
  bumpFiles: [
    { filename: "package.json", type: "json" },
    { filename: "package-lock.json", type: "json" },
    ...PACKAGES.map((p) => ({ filename: `packages/${p}/package.json`, type: "json" })),
    { filename: "src/lib/site.ts", updater },
  ],
};
