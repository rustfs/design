import { readFileSync, readdirSync, statSync } from "fs"
import { join } from "path"

const locales = ["en", "zh", "fr", "de", "ja", "pt", "es"]
const han = /[\u3400-\u9fff]/
const kana = /[\u3040-\u30ff]/
const simplifiedOnly = /[这设语门问东车马贝见页风飞为时个书对开关现经们齐]/

function files(dir, acc = []) {
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return acc
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) files(p, acc)
    else if (name.endsWith(".html")) acc.push(p)
  }
  return acc
}

function visible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
}

const failures = []
for (const locale of locales) {
  const pages = files(join("out", locale))
  if (!pages.length) failures.push(`${locale}: no html`)
  for (const page of pages) {
    const raw = readFileSync(page, "utf8")
    const text = visible(raw)
    const haystack = `${text}\n${raw}`
    const rel = page.slice(4)
    // Keep the S3 migration artwork vendor-neutral across locales.
    if (/[/\\](covers|social|video|web)[/\\]/.test(page) &&
        /\bMinIO\b|binary\s+replacement|S3\s+API\s+unchanged/i.test(text)) {
      failures.push(`${rel}: check the product name or migration claim in the example`)
    }
    if (locale !== "zh" && locale !== "ja" && han.test(haystack)) {
      const sample = haystack.match(/.{0,48}[\u3400-\u9fff].{0,48}/)?.[0]?.replace(/\s+/g, " ")
      failures.push(`${rel}: Han script (${sample})`)
    }
    if (locale !== "ja" && kana.test(haystack)) {
      const sample = haystack.match(/.{0,48}[\u3040-\u30ff].{0,48}/)?.[0]?.replace(/\s+/g, " ")
      failures.push(`${rel}: kana (${sample})`)
    }
    if (locale === "ja" && simplifiedOnly.test(haystack)) {
      const sample = haystack.match(/.{0,48}[这设语门问东车马贝见页风飞为时个书对开关现经们齐].{0,48}/)?.[0]?.replace(/\s+/g, " ")
      failures.push(`${rel}: simplified Chinese (${sample})`)
    }
  }
}

if (failures.length) {
  console.error(failures.slice(0, 80).join("\n"))
  console.error(`\n${failures.length} localized page issue(s)`)
  process.exit(1)
}
console.log("locale html check passed")
