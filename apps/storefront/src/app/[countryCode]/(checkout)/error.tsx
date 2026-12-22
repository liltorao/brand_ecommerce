"use client"

import { useEffect } from "react"

import ErrorState from "@modules/common/components/error-state"

// Route error boundary: keeps the checkout chrome in place and replaces
// only the failed step.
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
