import { getBaseURL } from "@lib/util/env"
import { Metadata, Viewport } from "next"
import { Archivo, Bricolage_Grotesque } from "next/font/google"
import { Toaster } from "@medusajs/ui"
import ServiceWorkerRegister from "@modules/common/components/service-worker-register"
import "styles/globals.css"

// Routine design system fonts (see design_handoff_routine_ecommerce/README.md):
// Bricolage Grotesque = display (headings, ROUTINE logo); Archivo = body/UI.
const archivo = Archivo({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
})

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  applicationName: "Routine",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Routine",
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
  themeColor: "#141414",
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      data-mode="light"
      className={`${archivo.variable} ${bricolage.variable}`}
    >
      <body>
        <main className="relative">{props.children}</main>
        <Toaster position="bottom-right" />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
