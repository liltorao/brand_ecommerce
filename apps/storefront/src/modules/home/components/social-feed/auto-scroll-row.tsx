"use client"

import { useEffect, useRef, type ReactNode } from "react"

// Pixels per second — slow enough to read an account name as it passes.
const SPEED = 32
// After a touch ends, wait this long before moving again.
const TOUCH_RESUME_MS = 2500

// A horizontal row that drifts on its own and can still be scrolled by hand.
// It is an ordinary scroll container (swipe, trackpad and keyboard all work);
// the drift only nudges `scrollLeft`. With `loop`, the items are rendered a
// second time so the row can wrap around without a visible jump.
// The drift stops while the pointer is over the row, while something inside
// has focus, during and just after a touch, while the row is off screen, and
// entirely for visitors who asked for reduced motion (the copy is then hidden
// and the row is a plain swipe list).
const AutoScrollRow = ({
  children,
  loop,
  label,
}: {
  // The <li> items.
  children: ReactNode
  loop: boolean
  label: string
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const firstRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    const first = firstRef.current
    if (!loop || !scroller || !first) {
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    let hovered = false
    let focused = false
    let touching = false
    let onScreen = false
    let touchTimer = 0
    let frame = 0
    let last = 0
    // Whole pixels are applied; the remainder is carried, because some
    // browsers round scrollLeft.
    let carry = 0

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 100) : 0
      last = now
      if (onScreen && !hovered && !focused && !touching) {
        carry += (SPEED * dt) / 1000
        const whole = Math.floor(carry)
        if (whole > 0) {
          carry -= whole
          scroller.scrollLeft += whole
        }
      }
      // Past the first copy: step back by exactly one copy (also covers a
      // visitor who scrolled ahead by hand).
      const span = first.offsetWidth
      if (span > 0 && scroller.scrollLeft >= span) {
        scroller.scrollLeft -= span
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
      },
      { threshold: 0.1 }
    )
    observer.observe(scroller)

    const onEnter = () => (hovered = true)
    const onLeave = () => (hovered = false)
    const onFocusIn = () => (focused = true)
    const onFocusOut = () => (focused = false)
    const onTouchStart = () => {
      window.clearTimeout(touchTimer)
      touching = true
    }
    const onTouchEnd = () => {
      window.clearTimeout(touchTimer)
      touchTimer = window.setTimeout(() => (touching = false), TOUCH_RESUME_MS)
    }

    scroller.addEventListener("mouseenter", onEnter)
    scroller.addEventListener("mouseleave", onLeave)
    scroller.addEventListener("focusin", onFocusIn)
    scroller.addEventListener("focusout", onFocusOut)
    scroller.addEventListener("touchstart", onTouchStart, { passive: true })
    scroller.addEventListener("touchend", onTouchEnd)
    scroller.addEventListener("touchcancel", onTouchEnd)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(touchTimer)
      observer.disconnect()
      scroller.removeEventListener("mouseenter", onEnter)
      scroller.removeEventListener("mouseleave", onLeave)
      scroller.removeEventListener("focusin", onFocusIn)
      scroller.removeEventListener("focusout", onFocusOut)
      scroller.removeEventListener("touchstart", onTouchStart)
      scroller.removeEventListener("touchend", onTouchEnd)
      scroller.removeEventListener("touchcancel", onTouchEnd)
    }
  }, [loop])

  const rowClass = "flex shrink-0 gap-1 pr-1 small:gap-2 small:pr-2"

  return (
    <div
      ref={scrollerRef}
      className="no-scrollbar overflow-x-auto overscroll-x-contain"
    >
      <div className={`flex w-max ${loop ? "" : "mx-auto"}`}>
        <ul ref={firstRef} aria-label={label} className={rowClass}>
          {children}
        </ul>
        {loop && (
          // Second copy for the wrap-around: not announced, not focusable.
          <ul aria-hidden="true" inert className={`${rowClass} motion-reduce:hidden`}>
            {children}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AutoScrollRow
