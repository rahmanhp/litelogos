// Version bumps for `release` (commit-and-tag-version). The site version lives in package.json, the lockfile and
// src/lib/site.ts (`version`, and `releaseDate` set to today in Asia/Jakarta). CHANGELOG.md is written by hand.
// No local tag: cloud sessions can't push tags, so the "Tag releases" workflow tags `chore(release): x.y.z` commits
// once `main` is pushed.
const updater = require.resolve("./scripts/version-file.js");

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
    { filename: "src/lib/site.ts", updater },
  ],
};
