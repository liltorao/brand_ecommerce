"use client"

import { useEffect } from "react"

// Registers the Routine PWA service worker (public/sw.js) — MOBILE ONLY.
// The PWA (offline shell + installability) is scoped to mobile viewports
// (< 1024px, matching the mobile chrome breakpoint), so desktop gets neither
// the service worker nor an install prompt. Skipped in dev so it never
// interferes with HMR / fast refresh.
const MOBILE_QUERY = "(max-width: 1023px)"

const ServiceWorkerRegister = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return
    if (!window.matchMedia(MOBILE_QUERY).matches) return

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registration failures are non-fatal — the app still works online.
      })
    }

    if (document.readyState === "complete") {
      register()
    } else {
      window.addEventListener("load", register)
      return () => window.removeEventListener("load", register)
    }
  }, [])

  return null
}

export default ServiceWorkerRegister
