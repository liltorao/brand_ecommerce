"use client"

import { useEffect } from "react"

import ErrorState from "@modules/common/components/error-state"

// Route error boundary: keeps the header and footer in place and replaces
// only the failed page content.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return <ErrorState reset={reset} />
}
