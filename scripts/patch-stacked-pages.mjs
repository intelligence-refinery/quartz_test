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
 *
 * Uses regex matching anchored to the getBasePath function so it is resilient
 * to minifier variable-name changes and doesn't accidentally patch the example
 * component's getCurrentSlug (which has the same signature).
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

// Find getBasePath() by its unique body.
// Compiled form: function <X>(){return typeof document>"u"?"":document.body?.dataset?.basepath??""}
// This only appears in the stacked inline script, not the example one.
const getBasePathRegex =
  /function (\w+)\(\)\{return typeof document>"u"\?"":document\.body\?\.dataset\?\.basepath\?\?""\}/
const getBasePathMatch = getBasePathRegex.exec(content)
if (!getBasePathMatch) {
  console.log("ℹ stacked-pages patch: getBasePath function not found — skipping")
  process.exit(0)
}
const getBasePathFn = getBasePathMatch[1]
const getBasePathEnd = getBasePathMatch.index + getBasePathMatch[0].length

// Search for getCurrentSlug() only in the portion of the file that comes AFTER
// getBasePath is defined. This prevents accidentally patching the example
// component's getCurrentSlug, which has the same shape but no getBasePath.
const afterGetBasePath = content.slice(getBasePathEnd)

const slugFnRegex =
  /function (\w+)\(\)\{let (\w+)=window\.location\.pathname;return \2\.startsWith\("\/"\)&&\(\2=\2\.slice\(1\)\),\2\.endsWith\("\/"\)&&\(\2=\2\.slice\(0,-1\)\),\2\|\|"index"\}/
const slugMatch = slugFnRegex.exec(afterGetBasePath)

if (!slugMatch) {
  console.log(
    "ℹ stacked-pages patch: getCurrentSlug pattern not found (already patched or plugin changed)",
  )
  process.exit(0)
}

const fn = slugMatch[1]
const v = slugMatch[2]
const bp = "_bp"

const replacement =
  `function ${fn}(){` +
  `let ${v}=window.location.pathname;` +
  `${v}.startsWith("/")&&(${v}=${v}.slice(1));` +
  `${v}.endsWith("/")&&(${v}=${v}.slice(0,-1));` +
  // Strip base path (e.g. "/quartz_test") so resolveBasePath() doesn't double it
  `let ${bp}=${getBasePathFn}();` +
  `${bp}.startsWith("/")&&(${bp}=${bp}.slice(1));` +
  `if(${bp}&&${v}.startsWith(${bp}+"/")){${v}=${v}.slice(${bp}.length+1)}` +
  `else if(${bp}&&${v}===${bp}){return"index"}` +
  `return ${v}||"index"` +
  `}`

const absoluteStart = getBasePathEnd + slugMatch.index
const result =
  content.slice(0, absoluteStart) +
  replacement +
  content.slice(absoluteStart + slugMatch[0].length)

writeFileSync(distFile, result)
console.log("✓ Patched stacked-pages: getCurrentSlug() now strips base path before storing slug")
