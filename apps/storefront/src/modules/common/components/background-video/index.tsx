"use client"

import { useEffect, useRef, useState } from "react"

// Muted background loop laid over a photo (the photo stays in the DOM under
// it, as first paint and LCP image). Rules it follows so video never costs a
// visitor who did not ask for it:
//  - nothing is requested until the page is interactive;
//  - never shown with "reduce motion" or data saving turned on;
//  - downloads and plays only while on screen (and while `active`), pauses
//    when scrolled away or when the tab is hidden;
//  - fades in once frames are actually playing, so a slow connection just
//    keeps showing the photo.
// The parent must be positioned; the video fills it.
const BackgroundVideo = ({
  src,
  active = true,
  className = "",
}: {
  src: string
  // Lets a carousel play only its current slide.
  active?: boolean
  className?: string
}) => {
  const ref = useRef<HTMLVideoElement>(null)
  const [allowed, setAllowed] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true
    setAllowed(!reducedMotion && !saveData)
  }, [])

  useEffect(() => {
    const video = ref.current
    if (!video) {
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [allowed])

  useEffect(() => {
    const video = ref.current
    if (!video) {
      return
    }
    if (active && onScreen) {
      // Autoplay can be refused (low-power mode); the photo simply stays.
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [active, onScreen, allowed])

  if (!allowed) {
    return null
  }

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
        playing ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  )
}

export default BackgroundVideo
