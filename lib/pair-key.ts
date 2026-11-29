export const locales = ["en", "zh", "fr", "de", "ja", "pt", "es"] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = "en"
export const extraLocales = ["fr", "de", "ja", "pt", "es"] as const
export type ExtraLocale = (typeof extraLocales)[number]

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

/** Stable id for a Chinese/English pair. Hex only, so a catalog never carries another language in its keys. */
export function pairKey(zh: string, en: string): string {
  const s = `${zh}\u0001${en}`
  let h = 0xcbf29ce484222325n
  const prime = 0x100000001b3n
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i))
    h = (h * prime) & 0xffffffffffffffffn
  }
  return h.toString(16)
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (vars[key] == null ? "" : String(vars[key])))
}

export const htmlLang: Record<Locale, string> = {
  en: "en",
  zh: "zh-CN",
  fr: "fr",
  de: "de",
  ja: "ja",
  pt: "pt",
  es: "es",
}

/**
 * Names of each language written in the language of the current page.
 * The switcher must not use another language's endonym.
 */
export const LANGUAGE_NAMES: Record<Locale, Record<Locale, string>> = {
  en: { en: "English", zh: "Chinese", fr: "French", de: "German", ja: "Japanese", pt: "Portuguese", es: "Spanish" },
  zh: { en: "英语", zh: "中文", fr: "法语", de: "德语", ja: "日语", pt: "葡萄牙语", es: "西班牙语" },
  fr: { en: "Anglais", zh: "Chinois", fr: "Français", de: "Allemand", ja: "Japonais", pt: "Portugais", es: "Espagnol" },
  de: { en: "Englisch", zh: "Chinesisch", fr: "Französisch", de: "Deutsch", ja: "Japanisch", pt: "Portugiesisch", es: "Spanisch" },
  ja: { en: "英語", zh: "中国語", fr: "フランス語", de: "ドイツ語", ja: "日本語", pt: "ポルトガル語", es: "スペイン語" },
  pt: { en: "Inglês", zh: "Chinês", fr: "Francês", de: "Alemão", ja: "Japonês", pt: "Português", es: "Espanhol" },
  es: { en: "Inglés", zh: "Chino", fr: "Francés", de: "Alemán", ja: "Japonés", pt: "Portugués", es: "Español" },
}
