#!/usr/bin/env node
/**
 * Patches the explorer plugin to scroll within its own container
 * instead of scrolling the main page when highlighting the active nav item.
 *
 * The original code calls activeElement.scrollIntoView({behavior:"smooth"}),
 * which scrolls the entire page. This replaces it with a scrollTop assignment
 * on the explorer's list container, keeping the scroll local to the sidebar.
 */
import { readFileSync, writeFileSync } from "fs"
import { join } from "path"

const explorerDist = join(process.cwd(), ".quartz/plugins/explorer/dist/index.js")

let content
try {
  content = readFileSync(explorerDist, "utf-8")
} catch {
  console.warn("⚠ Explorer plugin not found at", explorerDist, "— skipping patch")
  process.exit(0)
}

// Match: let <activeVar>=<containerVar>.querySelector(".active");<activeVar>&&<activeVar>.scrollIntoView({behavior:"smooth"})
// Replace with container-scoped scroll that doesn't move the main page
const patched = content.replace(
  /let (\w+)=(\w+)\.querySelector\("\.active"\);\1&&\1\.scrollIntoView\(\{behavior:"smooth"\}\)/g,
  (_, activeVar, containerVar) =>
    `let ${activeVar}=${containerVar}.querySelector(".active");${activeVar}&&(${containerVar}.scrollTop=${activeVar}.offsetTop-${containerVar}.clientHeight/2)`,
)

if (patched === content) {
  console.log("ℹ Explorer patch: pattern not found (already patched or plugin changed)")
} else {
  writeFileSync(explorerDist, patched)
  console.log("✓ Patched explorer: scrollIntoView → container-scoped scrollTop")
}
