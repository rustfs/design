import type { ReactNode } from "react"
import { getLocale, renderCopy } from "@/lib/i18n"

/** Artboard copy for the page locale only. The other language is not rendered. */
export function L({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  const locale = getLocale()
  return <span data-l={locale}>{renderCopy(locale, zh, en)}</span>
}
