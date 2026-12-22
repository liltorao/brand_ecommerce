"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

// Pixels per second — slow enough to read an account name as it passes.
const SPEED = 32
// After a touch ends, wait this long before moving again.
const TOUCH_RESUME_MS = 2500

// A horizontal row that drifts on its own and can still be scrolled by hand.
// It is an ordinary scroll container (swipe, trackpad and keyboard all work);
// the drift only nudges `scrollLeft`.
//
// The row loops only when one set of items is at least as wide as the row
// itself (measured, and re-measured on resize): the items are then rendered a
// second time so the row can wrap around without a visible jump. A narrower
// set would show the same photo twice at once, so it stays still and centred.
//
// The drift stops while the pointer is over the row, while something inside
// has focus, during and just after a touch, while the row is off screen, and
// entirely for visitors who asked for reduced motion (no copy, plain swipe
// list).
const AutoScrollRow = ({
  children,
  label,
}: {
  // The <li> items.
  children: ReactNode
  label: string
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const firstRef = useRef<HTMLUListElement>(null)
  const [looping, setLooping] = useState(false)

  // Decide whether there is enough content to loop.
  useEffect(() => {
    const scroller = scrollerRef.current
    const first = firstRef.current
    if (!scroller || !first) {
      return
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const measure = () =>
      setLooping(!motion.matches && first.offsetWidth >= scroller.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    observer.observe(first)
    motion.addEventListener("change", measure)
    return () => {
      observer.disconnect()
      motion.removeEventListener("change", measure)
    }
  }, [])

  // Drift while looping.
  useEffect(() => {
    const scroller = scrollerRef.current
    const first = firstRef.current
    if (!looping || !scroller || !first) {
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
      // Back to the start, so a row that stops looping is not left mid-way.
      scroller.scrollLeft = 0
    }
  }, [looping])

  // Without a copy the last item needs no trailing gap.
  const rowClass = `flex shrink-0 gap-1 small:gap-2 ${
    looping ? "pr-1 small:pr-2" : ""
  }`

  return (
    <div
      ref={scrollerRef}
      className="no-scrollbar overflow-x-auto overscroll-x-contain"
    >
      <div className={`flex w-max ${looping ? "" : "mx-auto"}`}>
        <ul ref={firstRef} aria-label={label} className={rowClass}>
          {children}
        </ul>
        {looping && (
          // Second copy for the wrap-around: not announced, not focusable.
          <ul aria-hidden="true" inert className={rowClass}>
            {children}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AutoScrollRow
