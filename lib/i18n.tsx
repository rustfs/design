import { cache, cloneElement, isValidElement, type ReactNode } from "react"
import de from "@/messages/de.json"
import es from "@/messages/es.json"
import fr from "@/messages/fr.json"
import ja from "@/messages/ja.json"
import pt from "@/messages/pt.json"
import { defaultLocale, pairKey, type ExtraLocale, type Locale } from "./pair-key"

export { defaultLocale, extraLocales, fill, htmlLang, isLocale, LANGUAGE_NAMES, locales, pairKey, type ExtraLocale, type Locale } from "./pair-key"

const catalogs: Record<ExtraLocale, Record<string, string>> = {
  fr: fr as Record<string, string>,
  de: de as Record<string, string>,
  ja: ja as Record<string, string>,
  pt: pt as Record<string, string>,
  es: es as Record<string, string>,
}

// Request-scoped locale for server components. Every layout and page calls
// setLocale() with its route param before rendering children.
const store = cache(() => ({ locale: defaultLocale as Locale }))

export function setLocale(locale: Locale) {
  store().locale = locale
}

export function getLocale(): Locale {
  return store().locale
}

/** String for one locale. Never falls back to another language. */
export function tr(locale: Locale, zh: string, en: string): string {
  if (locale === "zh") return zh
  if (locale === "en" || zh === en) return en
  const key = pairKey(zh, en)
  const value = catalogs[locale][key]
  if (value == null || value === "") {
    throw new Error(`Missing ${locale} translation [${key}]\nzh: ${zh}\nen: ${en}`)
  }
  return value
}

/** Catalog passed to client components. Keys are hashes, values are this locale only. */
export function messagesFor(locale: Locale): Record<string, string> {
  if (locale === "en" || locale === "zh") return {}
  return catalogs[locale]
}

function partsOf(node: ReactNode): string[] {
  const out: string[] = []
  const walk = (n: ReactNode) => {
    if (n == null || typeof n === "boolean") return
    if (typeof n === "string" || typeof n === "number") {
      const text = String(n).replace(/\s+/g, " ").trim()
      if (text) out.push(text)
      return
    }
    if (Array.isArray(n)) {
      n.forEach(walk)
      return
    }
    if (isValidElement(n)) walk((n.props as { children?: ReactNode }).children)
  }
  walk(node)
  return out
}

function mapParts(node: ReactNode, fn: (part: string) => string): ReactNode {
  if (node == null || typeof node === "boolean") return node
  if (typeof node === "string" || typeof node === "number") {
    const text = String(node).replace(/\s+/g, " ").trim()
    if (!text) return node
    return fn(text)
  }
  if (Array.isArray(node)) return node.map((child) => mapParts(child, fn))
  if (isValidElement(node)) {
    const children = (node.props as { children?: ReactNode }).children
    return cloneElement(node, undefined, mapParts(children, fn))
  }
  return node
}

function withBreaks(text: string): ReactNode {
  const lines = text.split("\n")
  if (lines.length === 1) return text
  return lines.map((line, index) => (
    <span key={index}>
      {index > 0 && <br />}
      {line}
    </span>
  ))
}

/** One language of a bilingual node. Japanese keeps the Chinese line structure; Latin locales keep the English one. */
export function renderCopy(locale: Locale, zh: ReactNode, en: ReactNode): ReactNode {
  if (locale === "zh") return zh
  if (locale === "en") return en
  if (typeof zh === "string" && typeof en === "string") return tr(locale, zh, en)
  const zhParts = partsOf(zh)
  const enParts = partsOf(en)
  if (zhParts.length === enParts.length && zhParts.length > 0) {
    let index = 0
    // Latin and Japanese share the English line structure, so one translation fits the slot.
    return mapParts(en, (part) => {
      const zhText = zhParts[index]
      index += 1
      return tr(locale, zhText ?? "", part)
    })
  }
  return withBreaks(tr(locale, zhParts.join("\n"), enParts.join("\n")))
}

/** Pick the string or node for the current request locale. */
export function t<T>(zh: T, en: T): T {
  return renderCopy(getLocale(), zh as ReactNode, en as ReactNode) as T
}

/** Inline copy for server components: <T zh="标志" en="Logo" /> */
export function T({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  return <>{renderCopy(getLocale(), zh, en)}</>
}

export function href(locale: Locale, path = "") {
  const clean = path.replace(/^\/+|\/+$/g, "")
  return clean ? `/${locale}/${clean}/` : `/${locale}/`
}
