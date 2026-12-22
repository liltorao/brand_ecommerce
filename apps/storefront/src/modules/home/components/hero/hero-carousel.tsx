"use client"

import BackgroundVideo from "@modules/common/components/background-video"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

export type HeroSlide = {
  image: string
  // Optional muted loop played over the image while the slide is current.
  video?: string
  eyebrow: string
  title: string
  description: string
  cta: string
  href: string
}

const AUTOPLAY_MS = 7000
// A slide with video stays long enough for its loop to play through once.
const VIDEO_SLIDE_MS = 11000
// Pointer travel (px) beyond which a press is treated as a drag, not a click —
// used both to suppress the CTA navigation and to decide direction on release.
const DRAG_THRESHOLD = 8

// Client carousel for the home hero. Slides come from the server component
// (admin-configured banners, or built-in fallback). Interaction: a horizontal
// track that follows the pointer — hold-drag on desktop, swipe on mobile — with
// seamless looping (edge clones), auto-advance, and dot navigation. No arrows.
const HeroCarousel = ({ slides }: { slides: HeroSlide[] }) => {
  const many = slides.length > 1

  // Render with a clone of the last slide prepended and the first appended so a
  // drag past either end animates onto a real-looking slide, then silently
  // snaps back to the true one on transitionend.
  const rendered = many
    ? [slides[slides.length - 1], ...slides, slides[0]]
    : slides

  const [pos, setPos] = useState(many ? 1 : 0) // index within `rendered`
  const [withTransition, setWithTransition] = useState(true)
  const [dragPx, setDragPx] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(false)

  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const startXRef = useRef(0)
  const widthRef = useRef(1)
  const pausedRef = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const realIndex = many ? (pos - 1 + slides.length) % slides.length : 0

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => setReduceMotion(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  const step = useCallback((delta: number) => {
    setWithTransition(true)
    setPos((p) => p + delta)
  }, [])

  // Auto-advance — paused while hovered (desktop) or during an active drag, and
  // disabled entirely when the user prefers reduced motion.
  const currentHasVideo = Boolean(rendered[pos]?.video)
  useEffect(() => {
    if (!many || reduceMotion) return
    let id = 0
    const advance = () => {
      // Held back while hovered or dragged; try again shortly.
      if (pausedRef.current || draggingRef.current) {
        id = window.setTimeout(advance, 1000)
        return
      }
      setWithTransition(true)
      setPos((p) => p + 1)
    }
    id = window.setTimeout(
      advance,
      currentHasVideo ? VIDEO_SLIDE_MS : AUTOPLAY_MS
    )
    return () => window.clearTimeout(id)
  }, [many, reduceMotion, pos, currentHasVideo])

  // Seamless loop: after landing on a clone, jump (without transition) to its
  // real twin so the next move continues in the same direction.
  const handleTransitionEnd = () => {
    if (!many) return
    if (pos === rendered.length - 1) {
      setWithTransition(false)
      setPos(1)
    } else if (pos === 0) {
      setWithTransition(false)
      setPos(slides.length)
    }
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    if (!many) return
    draggingRef.current = true
    movedRef.current = false
    startXRef.current = e.clientX
    widthRef.current = containerRef.current?.offsetWidth || 1
    setWithTransition(false)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!draggingRef.current) return
    const dx = e.clientX - startXRef.current
    if (Math.abs(dx) > DRAG_THRESHOLD) movedRef.current = true
    setDragPx(dx)
  }

  const onPointerUp = (e: ReactPointerEvent) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    const dx = e.clientX - startXRef.current
    setDragPx(0)
    setWithTransition(true)
    // Commit to the next/prev slide once the drag passes ~15% of the width.
    const threshold = widthRef.current * 0.15
    if (dx <= -threshold) setPos((p) => p + 1)
    else if (dx >= threshold) setPos((p) => p - 1)
  }

  // A drag ends in a synthetic click; swallow it so the CTA doesn't navigate
  // when the user was only swiping.
  const onClickCapture = (e: ReactMouseEvent) => {
    if (movedRef.current) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  if (!slides.length) return null

  const slideWidthPct = 100 / rendered.length
  const trackStyle: CSSProperties = {
    width: `${rendered.length * 100}%`,
    transform: `translateX(calc(-${pos * slideWidthPct}% + ${dragPx}px))`,
    transition:
      withTransition && !reduceMotion
        ? "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"
        : "none",
    touchAction: "pan-y",
  }

  return (
    <section className="relative w-full bg-ink" aria-roledescription="carousel">
      <div
        ref={containerRef}
        className="relative h-[86svh] min-h-[460px] w-full overflow-hidden small:h-[90svh]"
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
      >
        <div
          className={`flex h-full select-none ${
            many ? "cursor-grab active:cursor-grabbing" : ""
          }`}
          style={trackStyle}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
          onTransitionEnd={handleTransitionEnd}
        >
          {rendered.map((slide, i) => (
            <div
              key={`${slide.image}-${i}`}
              className="relative h-full shrink-0"
              style={{ width: `${slideWidthPct}%` }}
              aria-hidden={many ? i !== pos : undefined}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={i === 0}
                draggable={false}
                sizes="100vw"
                className="object-cover object-[center_25%]"
              />
              {/* Mounted for the current real slide only: an edge clone would
                  play the same clip again, then restart it on the snap back.
                  Framed like the photo so nothing shifts as it fades in. */}
              {slide.video &&
                i === pos &&
                (!many || (i >= 1 && i <= slides.length)) && (
                  <BackgroundVideo
                    src={slide.video}
                    className="object-[center_25%]"
                  />
                )}
              {/* Scrim for legibility (strongest at the bottom, where the
                  centred copy sits). */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/10" />

              <div className="absolute inset-0 flex items-end pb-16 small:pb-20">
                <div className="content-container">
                  <div className="mx-auto flex max-w-3xl flex-col items-center text-center text-white">
                    {slide.eyebrow && (
                      <p className="text-[12px] uppercase tracking-[0.4em] text-white/90 small:text-sm">
                        {slide.eyebrow}
                      </p>
                    )}
                    <h1 className="mt-4 font-display text-5xl uppercase leading-[1.02] text-white sm:text-6xl large:text-[88px]">
                      {slide.title}
                    </h1>
                    {slide.description && (
                      <p className="mt-4 max-w-md text-sm text-white/85 sm:text-base">
                        {slide.description}
                      </p>
                    )}
                    <LocalizedClientLink
                      href={slide.href}
                      draggable={false}
                      className="btn-underline mt-7 text-white"
                    >
                      {slide.cta}
                    </LocalizedClientLink>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots — the only visible control now that arrows are removed. */}
        {many && (
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={`${s.title}-${i}`}
                type="button"
                onClick={() => {
                  setWithTransition(true)
                  setPos(i + 1)
                }}
                aria-label={`Đến slide ${i + 1}`}
                aria-current={i === realIndex}
                className={
                  i === realIndex
                    ? "h-px w-8 bg-white transition-all"
                    : "h-px w-8 bg-white/40 transition-all hover:bg-white/80"
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default HeroCarousel
