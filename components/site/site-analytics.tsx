"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

declare global {
  interface Window {
    RustFSAnalytics?: { page(): void }
  }
}

export function SiteAnalytics() {
  const pathname = usePathname()

  useEffect(() => {
    // The consent script handles first load. Track subsequent App Router navigations.
    window.RustFSAnalytics?.page()
  }, [pathname])

  return (
    <>
      <link rel="stylesheet" href="/posthog-consent.css" precedence="default" />
      <script defer src="/posthog.js" />
      <script defer src="/posthog-consent.js" />
    </>
  )
}
