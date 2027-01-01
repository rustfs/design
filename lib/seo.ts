import { defaultLocale, href, htmlLang, isLocale, locales, type Locale } from "@/lib/i18n"

export const siteOrigin = "https://design.rustfs.com"

export function designAlternates(locale: string = defaultLocale, slug = "") {
  const url = (language: Locale) => siteOrigin + href(language, slug)
  return {
    canonical: url(isLocale(locale) ? locale : defaultLocale),
    languages: {
      ...Object.fromEntries(locales.map((language) => [htmlLang[language], url(language)])),
      "x-default": url(defaultLocale),
    },
  }
}
