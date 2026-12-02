"use client"

import { createContext, useCallback, useContext } from "react"
import { pairKey, type Locale } from "@/lib/pair-key"

const LocaleContext = createContext<Locale>("en")
const MessagesContext = createContext<Record<string, string>>({})

export function LocaleProvider({ locale, messages = {}, children }: { locale: Locale; messages?: Record<string, string>; children: React.ReactNode }) {
  return (
    <LocaleContext.Provider value={locale}>
      <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  return useContext(LocaleContext)
}

/** Client-side picker. Resolves fr/de/ja/pt/es from the page catalog and never falls back. */
export function useT() {
  const locale = useLocale()
  const messages = useContext(MessagesContext)
  return useCallback(
    <T,>(zh: T, en: T): T => {
      if (locale === "zh") return zh
      if (locale === "en" || zh === en) return en
      if (typeof zh !== "string" || typeof en !== "string") {
        throw new Error(`Missing ${locale} translation for non-string copy`)
      }
      const value = messages[pairKey(zh, en)]
      if (value == null || value === "") throw new Error(`Missing ${locale} translation\nzh: ${zh}\nen: ${en}`)
      return value as T
    },
    [locale, messages],
  )
}
