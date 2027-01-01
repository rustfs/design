import type { MetadataRoute } from "next"
import { locales } from "@/lib/i18n"
import { NAV } from "@/lib/nav"
import { designAlternates } from "@/lib/seo"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return NAV.flatMap((group) => group.items).flatMap(({ slug }) =>
    locales.map((locale) => {
      const { canonical, languages } = designAlternates(locale, slug)
      return { url: canonical, alternates: { languages } }
    }),
  )
}
