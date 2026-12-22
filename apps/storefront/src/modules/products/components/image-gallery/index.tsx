"use client"

import { HttpTypes } from "@medusajs/types"
import dynamic from "next/dynamic"
import Image from "next/image"
import { useRef, useState } from "react"

// The zoom viewer (dialog, transitions, pan/zoom) is only needed once a
// shopper taps a photo, so its code is fetched on first open instead of being
// shipped with every product page.
const ImageLightbox = dynamic(
  () => import("@modules/products/components/image-lightbox"),
  { ssr: false }
)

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

// PDP gallery. One set of photo tiles serves both layouts, switched by CSS
// alone: a swipeable full-width strip with a position indicator on mobile, a
// two-column grid that scrolls with the page on desktop. Rendering the photos
// once matters for speed — a second, hidden copy would still be preloaded and
// downloaded. Clicking any photo opens the zoomable fullscreen viewer. Fixed
// 2:3 boxes avoid layout shift.
const ImageGallery = ({ images, title }: ImageGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  // Stays true after the first open so the close transition can still play.
  const [lightboxLoaded, setLightboxLoaded] = useState(false)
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
    setLightboxLoaded(true)
    setLightboxOpen(true)
  }

  // The lightbox can change the active photo; keep the mobile strip in step.
  // On desktop the container does not scroll, so this is a no-op there.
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
      <div
        ref={stripRef}
        onScroll={onStripScroll}
        className="-mx-6 flex snap-x snap-mandatory overflow-x-auto no-scrollbar small:mx-0 small:grid small:grid-cols-2 small:gap-3 small:overflow-visible"
      >
        {buildRows(images.length).map(({ index, wide }) => {
          const image = images[index]
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => openAt(index)}
              className={`relative aspect-[2/3] w-full shrink-0 snap-center overflow-hidden bg-surface small:cursor-zoom-in ${
                wide ? "small:col-span-2" : ""
              }`}
              aria-label={`Phóng to ảnh ${index + 1}`}
            >
              <div className="absolute inset-0 img-skeleton" aria-hidden />
              {image.url && (
                <Image
                  src={image.url}
                  alt={`${title} — ảnh ${index + 1}`}
                  fill
                  // Only the first photo is the LCP candidate in either layout.
                  priority={index === 0}
                  quality={85}
                  sizes={
                    wide
                      ? "(max-width: 1023px) 100vw, (max-width: 1440px) 62vw, 900px"
                      : "(max-width: 1023px) 100vw, (max-width: 1440px) 31vw, 450px"
                  }
                  className="object-cover object-center"
                />
              )}
            </button>
          )
        })}
      </div>

      {images.length > 1 && (
        <div className="flex small:hidden items-center justify-center gap-1.5 mt-4">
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

      {lightboxLoaded && (
        <ImageLightbox
          images={images}
          index={Math.min(activeIndex, images.length - 1)}
          onIndexChange={syncStrip}
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={title}
        />
      )}
    </div>
  )
}

export default ImageGallery
