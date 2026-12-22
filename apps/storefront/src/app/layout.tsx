import { getBaseURL } from "@lib/util/env"
import { Metadata, Viewport } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import { Toaster } from "@medusajs/ui"
import ServiceWorkerRegister from "@modules/common/components/service-worker-register"
import "styles/globals.css"

// Playfair Display = display serif (headings, PUZZLES logo); Inter = body/UI.
// Both ship a Vietnamese subset, which the diacritics in headings rely on.
const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  display: "swap",
})

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  applicationName: "Puzzles",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Puzzles",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
}

// viewportFit=cover lets the mobile PWA paint into the notch / home-indicator
// safe areas (see env(safe-area-inset-*) usage in globals.css and mobile chrome).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#111111",
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      data-mode="light"
      className={`${inter.variable} ${playfair.variable}`}
    >
      <body>
        <main className="relative">{props.children}</main>
        <Toaster position="bottom-right" />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
