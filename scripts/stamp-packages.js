/**
 * Prepares packages/* for `npm publish`, after they are built: the current license and repository links, also when the
 * packages are built from an older release (the `source` input of publish-npm.yml), whose files predate them.
 * npm checks `repository.url` against the GitHub repository it publishes from.
 * Usage: node <path>/stamp-packages.js <root of the built source> <license file> <package>…
 */
const { copyFileSync, readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const REPO = "https://github.com/rahmanhp/litelogos";

/** package.json with the license and links every published package carries. */
function stamp(pkg, dir) {
  return {
    ...pkg,
    license: "SEE LICENSE IN LICENSE",
    repository: { type: "git", url: `git+${REPO}.git`, directory: `packages/${dir}` },
    bugs: { url: `${REPO}/issues` },
  };
}

module.exports = { REPO, stamp };

if (require.main === module) {
  const [root, license, ...dirs] = process.argv.slice(2);
  if (!dirs.length) throw new Error("Usage: stamp-packages.js <root> <license file> <package>…");
  for (const dir of dirs) {
    const file = join(root, "packages", dir, "package.json");
    writeFileSync(file, `${JSON.stringify(stamp(JSON.parse(readFileSync(file, "utf8")), dir), null, 2)}\n`);
    copyFileSync(license, join(root, "packages", dir, "LICENSE"));
  }
  console.log(`Stamped ${dirs.length} packages with ${license}`);
}
