"use client"

import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useRef, useState } from "react"

import ImageLightbox from "@modules/products/components/image-lightbox"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title: string
}

// Lays the photos out in the editorial rhythm "two side by side, then one
// full width", repeating. A photo that would be left alone in a pair row is
// promoted to full width, so the grid never ends with an empty cell.
const buildRows = (count: number): { index: number; wide: boolean }[] => {
  const tiles: { index: number; wide: boolean }[] = []
  let i = 0
  let pairNext = true

  while (i < count) {
    if (pairNext && count - i >= 2) {
      tiles.push({ index: i, wide: false }, { index: i + 1, wide: false })
      i += 2
    } else {
      tiles.push({ index: i, wide: true })
      i += 1
    }
    pairNext = !pairNext
  }

  return tiles
}

// PDP gallery. Desktop: every photo is visible at once in a two-column grid
// that scrolls with the page while the buy panel stays pinned. Mobile: a
// swipeable full-width strip with a position indicator. Clicking any photo
// opens the zoomable fullscreen viewer. Fixed 2:3 boxes avoid layout shift.
const ImageGallery = ({ images, title }: ImageGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const stripRef = useRef<HTMLDivElement>(null)

  if (!images.length) {
    return (
      <div className="aspect-[2/3] w-full bg-surface flex items-center justify-center text-sm text-muted small:max-w-[50%]">
        Không có ảnh
      </div>
    )
  }

  const openAt = (index: number) => {
    setActiveIndex(index)
    setLightboxOpen(true)
  }

  // The lightbox can change the active photo; keep the mobile strip in step.
  const syncStrip = (index: number) => {
    setActiveIndex(index)
    const strip = stripRef.current
    if (strip) {
      strip.scrollTo({ left: index * strip.clientWidth })
    }
  }

  const onStripScroll = () => {
    const strip = stripRef.current
    if (!strip || !strip.clientWidth) return
    const index = Math.round(strip.scrollLeft / strip.clientWidth)
    if (index !== activeIndex) setActiveIndex(index)
  }

  return (
    <div>
      {/* Desktop grid */}
      <div className="hidden small:grid grid-cols-2 gap-3">
        {buildRows(images.length).map(({ index, wide }) => {
          const image = images[index]
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => openAt(index)}
              className={`relative aspect-[2/3] w-full overflow-hidden bg-surface cursor-zoom-in ${
                wide ? "col-span-2" : ""
              }`}
              aria-label={`Phóng to ảnh ${index + 1}`}
            >
              <div className="absolute inset-0 img-skeleton" aria-hidden />
              {image.url && (
                <Image
                  src={image.url}
                  alt={`${title} — ảnh ${index + 1}`}
                  fill
                  priority={index < 2}
                  quality={85}
                  sizes={
                    wide
                      ? "(max-width: 1440px) 62vw, 900px"
                      : "(max-width: 1440px) 31vw, 450px"
                  }
                  className="object-cover object-center"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Mobile swipe strip — bleeds to the screen edges */}
      <div className="small:hidden -mx-6">
        <div
          ref={stripRef}
          onScroll={onStripScroll}
          className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => openAt(index)}
              className="relative aspect-[2/3] w-full shrink-0 snap-center overflow-hidden bg-surface"
              aria-label={`Phóng to ảnh ${index + 1}`}
            >
              <div className="absolute inset-0 img-skeleton" aria-hidden />
              {image.url && (
                <Image
                  src={image.url}
                  alt={`${title} — ảnh ${index + 1}`}
                  fill
                  priority={index === 0}
                  quality={85}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              )}
            </button>
          ))}
        </div>

        {images.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-4">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => syncStrip(index)}
                aria-label={`Ảnh ${index + 1}`}
                aria-current={index === activeIndex}
                className={`h-px transition-all ${
                  index === activeIndex ? "w-8 bg-ink" : "w-4 bg-line-strong"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        images={images}
        index={Math.min(activeIndex, images.length - 1)}
        onIndexChange={syncStrip}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={title}
      />
    </div>
  )
}

export default ImageGallery
