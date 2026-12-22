"use client"

import { useRouter } from "next/navigation"
import { ReactNode } from "react"

// Mobile app bar (design_handoff hi-fi: back ← + centered title + optional
// right action). Mobile-only (hidden ≥ small); desktop keeps the full Nav.
// `sticky` keeps it pinned while the page scrolls under it.
type MobileAppBarProps = {
  title: string
  href?: string
  right?: ReactNode
  onBack?: () => void
  sticky?: boolean
}

const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
    <path d="M15 18 9 12l6-6" />
  </svg>
)

const MobileAppBar = ({ title, href, right, onBack, sticky = true }: MobileAppBarProps) => {
  const router = useRouter()

  const handleBack = () => {
    if (onBack) return onBack()
    if (href) return router.push(href)
    router.back()
  }

  return (
    <div
      className={`small:hidden ${sticky ? "sticky top-0 z-30" : ""} flex h-14 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur-md`}
    >
      <button
        type="button"
        onClick={handleBack}
        aria-label="Quay lại"
        className="-ml-1 flex h-9 w-9 items-center justify-center text-ink"
      >
        <BackIcon />
      </button>
      <h1 className="font-display text-base font-normal uppercase tracking-[0.03em] text-ink">
        {title}
      </h1>
      <div className="flex h-9 min-w-9 items-center justify-end text-ink">
        {right}
      </div>
    </div>
  )
}

export default MobileAppBar
