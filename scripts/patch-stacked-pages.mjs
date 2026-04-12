#!/usr/bin/env node
/**
 * Patches the stacked-pages plugin so getCurrentSlug() strips the base path
 * before storing a tab's slug.
 *
 * Root cause: getCurrentSlug() returns the full pathname minus the leading "/",
 * e.g. "quartz_test/handbook/getting-started-with-cc". When navigateToTab()
 * calls resolveBasePath(slug), it prepends the base path ("/quartz_test") again,
 * producing the doubled URL ".../quartz_test/quartz_test/...".
 *
 * The fix strips the base path from the stored slug so resolveBasePath() sees
 * only the page-relative part ("handbook/getting-started-with-cc").
 */
import { readFileSync, writeFileSync } from "fs"
import { join } from "path"

const distFile = join(process.cwd(), ".quartz/plugins/stacked-pages/dist/index.js")

let content
try {
  content = readFileSync(distFile, "utf-8")
} catch {
  console.warn("⚠ stacked-pages plugin not found at", distFile, "— skipping patch")
  process.exit(0)
}

// Match the minified getCurrentSlug() function (compiled as "d") inside the
// stacked_inline_default string. The function stores the raw pathname without
// stripping the base path first.
const original =
  `function d(){let u=window.location.pathname;return u.startsWith("/")&&(u=u.slice(1)),u.endsWith("/")&&(u=u.slice(0,-1)),u||"index"}`

// Replacement strips the base path (from getBasePath() / "h()") before returning,
// so the stored slug is relative to the site root (not including the subdir prefix).
const patched =
  `function d(){let u=window.location.pathname;u.startsWith("/")&&(u=u.slice(1));u.endsWith("/")&&(u=u.slice(0,-1));let p=h();p.startsWith("/")&&(p=p.slice(1));if(p&&u.startsWith(p+"/")){u=u.slice(p.length+1)}else if(p&&u===p){return"index"}return u||"index"}`

const result = content.replace(original, patched)

if (result === content) {
  console.log("ℹ stacked-pages patch: pattern not found (already patched or plugin changed)")
} else {
  writeFileSync(distFile, result)
  console.log("✓ Patched stacked-pages: getCurrentSlug() now strips base path before storing slug")
}
