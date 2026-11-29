import Link from "next/link"
import { Wordmark } from "@/components/brand/logo"
import { Stripe } from "@/components/brand/stripe"

// "/" opens the language chosen last time, otherwise English.
const script = `try{var a=["en","zh","fr","de","ja","pt","es"];var l=localStorage.getItem("rfs-lang");if(a.indexOf(l)<0)l="en";location.replace("/"+l+"/"+location.hash)}catch(e){location.replace("/en/")}`

export default function RootPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ display: "grid", gap: 28, justifyItems: "start" }}>
          <Wordmark className="h-auto w-[min(320px,70vw)] text-white" />
          <span style={{ ["--mx-data" as string]: "#0062FF", ["--mx-parity" as string]: "#FF5E14" }}>
            <Stripe />
          </span>
          <nav style={{ display: "flex", flexWrap: "wrap", gap: 8 }} aria-label="Language">
            {[
              ["/en/", "English"],
              ["/zh/", "中文"],
              ["/fr/", "Français"],
              ["/de/", "Deutsch"],
              ["/ja/", "日本語"],
              ["/pt/", "Português"],
              ["/es/", "Español"],
            ].map(([href, name]) => (
              <Link key={href} href={href} style={{ color: "#FFFFFF", border: "1px solid rgba(255,255,255,.3)", padding: "8px 14px", textDecoration: "none", fontSize: 14 }}>{name}</Link>
            ))}
          </nav>
        </div>
      </main>
    </>
  )
}
