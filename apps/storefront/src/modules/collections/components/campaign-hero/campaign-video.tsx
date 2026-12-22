"use client"

import { useEffect, useState } from "react"

// Muted background loop laid over the hero photo. The photo underneath stays
// the first paint (and the LCP image); the video is only requested after the
// page is interactive, and never for visitors who ask for reduced motion or
// have data saving turned on.
const CampaignVideo = ({ src, poster }: { src: string; poster: string }) => {
  const [play, setPlay] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true
    setPlay(!reducedMotion && !saveData)
  }, [])

  if (!play) {
    return null
  }

  return (
    <video
      className="absolute inset-0 h-full w-full object-cover"
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  )
}

export default CampaignVideo
