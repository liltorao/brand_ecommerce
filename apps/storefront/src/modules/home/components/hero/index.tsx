"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"
import { useCallback, useEffect, useState } from "react"

// Routine home hero carousel (design_handoff screen 01): full-bleed image,
// bottom gradient scrim, accent eyebrow, Bricolage display title, pill CTA,
// ‹ › arrows + dots. Only one campaign image ships with this handoff
// (public/hero-banner.png), so all slides share it with distinct copy —
// swap `image` per slide once real campaign photography is available.
const SLIDES = [
  {
    image: "/hero-banner.png",
    eyebrow: "Bộ sưu tập mới",
    title: "Thu Đông 2026",
    description: "Phom dáng chuẩn, chất liệu tốt cho Nam và Nữ.",
    cta: "Khám phá →",
    href: "/store",
  },
  {
    image: "/hero-banner.png",
    eyebrow: "Ưu đãi tuần này",
    title: "Sale đến 30%",
    description: "Săn ngay các thiết kế bán chạy trước khi hết size.",
    cta: "Mua ngay →",
    href: "/store",
  },
  {
    image: "/hero-banner.png",
    eyebrow: "Routine x Ten11",
    title: "Bộ sưu tập giới hạn",
    description: "Thiết kế độc quyền, số lượng có hạn.",
    cta: "Xem bộ sưu tập →",
    href: "/store",
  },
]

const Hero = () => {
  const [active, setActive] = useState(0)

  const goTo = useCallback((index: number) => {
    setActive((index + SLIDES.length) % SLIDES.length)
  }, [])

  const next = useCallback(() => goTo(active + 1), [active, goTo])
  const prev = useCallback(() => goTo(active - 1), [active, goTo])

  useEffect(() => {
    const timer = window.setInterval(next, 7000)
    return () => window.clearInterval(timer)
  }, [next])

  const slide = SLIDES[active]

  return (
    <section className="relative w-full bg-surface">
      <div className="relative w-full aspect-[3/4] sm:aspect-[16/10] large:aspect-[21/9] overflow-hidden">
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Bottom-up scrim for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-12 large:p-16">
          <div className="max-w-xl text-white">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/90">
              {slide.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl large:text-6xl font-extrabold tracking-tight text-white">
              {slide.title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/85">
              {slide.description}
            </p>
            <LocalizedClientLink
              href={slide.href}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white text-ink px-7 h-12 text-sm font-semibold uppercase tracking-wide hover:bg-white/90 transition-colors"
            >
              {slide.cta}
            </LocalizedClientLink>
          </div>
        </div>

        {/* Arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Slide trước"
          className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center h-9 w-9 rounded-full bg-white/90 text-ink hover:bg-white transition-colors"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Slide tiếp theo"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center h-9 w-9 rounded-full bg-white/90 text-ink hover:bg-white transition-colors"
        >
          ›
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Đến slide ${i + 1}`}
              aria-current={i === active}
              className={
                i === active
                  ? "h-1.5 w-6 rounded-full bg-white transition-all"
                  : "h-1.5 w-1.5 rounded-full bg-white/50 hover:bg-white/80 transition-all"
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
