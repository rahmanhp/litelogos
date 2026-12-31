import fs from "node:fs";
import path from "node:path";

/** "## [0.0.2] — 2026-12-24" */
const VERSION_HEADER = /^## \[(\d+\.\d+\.\d+)\] — (\d{4}-\d{2}-\d{2})$/gm;

/** Every version in a changelog with its date (YYYY-MM-DD), newest first as written. */
export const parseReleases = (changelog: string) => [...changelog.matchAll(VERSION_HEADER)].map(([, version, date]) => ({ version: version!, date: date! }));

/** Server only: every version in `CHANGELOG.md`, newest first. */
export const getReleases = () => parseReleases(fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8"));
