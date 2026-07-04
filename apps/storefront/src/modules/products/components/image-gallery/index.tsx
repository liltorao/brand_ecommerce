"use client"

import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import ImageLightbox from "@modules/products/components/image-lightbox"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title: string
}

// PDP gallery (design_handoff wireframe screen 03): vertical thumbnail rail +
// main image, plus a dot indicator that takes over on small screens where the
// rail is hidden. Scrolling the wheel over the main image steps through the
// photos; clicking opens a fullscreen viewer that can be magnified. Fixed 3:4
// aspect ratios throughout to avoid layout shift while images load.
const ImageGallery = ({ images, title }: ImageGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const mainRef = useRef<HTMLButtonElement>(null)
  // Kept in a ref so the (once-attached) wheel listener always reads the latest
  // index without needing to re-bind on every change.
  const indexRef = useRef(0)
  const lastWheel = useRef(0)
  indexRef.current = Math.min(activeIndex, images.length - 1)

  // Wheel over the main image = step between photos. Attached non-passively so
  // we can preventDefault; at the first/last image we let the event through so
  // the page can still scroll past the gallery instead of trapping the user.
  useEffect(() => {
    const el = mainRef.current
    if (!el) return

    const last = images.length - 1
    if (last < 1) return

    const onWheel = (e: WheelEvent) => {
      const cur = indexRef.current
      const down = e.deltaY > 0

      if ((down && cur === last) || (!down && cur === 0)) {
        return
      }

      e.preventDefault()

      if (e.timeStamp - lastWheel.current < 120) {
        return
      }
      lastWheel.current = e.timeStamp

      setActiveIndex(cur + (down ? 1 : -1))
    }

    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [images.length])

  if (!images.length) {
    return (
      <div className="flex items-start gap-3 small:gap-4">
        <div className="flex-1 aspect-[3/4] w-full bg-surface flex items-center justify-center text-sm text-muted">
          Không có ảnh
        </div>
      </div>
    )
  }

  const active = images[Math.min(activeIndex, images.length - 1)]

  return (
    <div className="flex items-start gap-3 small:gap-4">
      {/* Vertical thumbnail rail — desktop only */}
      {images.length > 1 && (
        <div className="hidden small:flex flex-col gap-3 w-20 shrink-0">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative aspect-[3/4] w-full overflow-hidden bg-surface border transition-colors ${
                index === activeIndex
                  ? "border-ink"
                  : "border-transparent hover:border-line-strong"
              }`}
              aria-label={`Ảnh ${index + 1}`}
              aria-current={index === activeIndex}
            >
              {image.url && (
                <Image
                  src={image.url}
                  alt=""
                  aria-hidden
                  fill
                  quality={60}
                  sizes="80px"
                  className="object-cover object-center"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main image — wheel to change, click to open the zoomable viewer */}
      <div className="flex-1 min-w-0">
        <button
          ref={mainRef}
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative aspect-[3/4] w-full overflow-hidden bg-surface cursor-zoom-in"
          aria-label="Phóng to ảnh sản phẩm"
        >
          <div className="absolute inset-0 img-skeleton" aria-hidden />
          {active.url && (
            <Image
              src={active.url}
              alt={`${title} — ảnh ${activeIndex + 1}`}
              fill
              priority
              quality={85}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          )}
        </button>

        {/* Dots — mobile/tablet only */}
        {images.length > 1 && (
          <div className="flex small:hidden items-center justify-center gap-2 mt-4">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Ảnh ${index + 1}`}
                aria-current={index === activeIndex}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeIndex ? "w-5 bg-ink" : "w-1.5 bg-line-strong"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        images={images}
        index={activeIndex}
        onIndexChange={setActiveIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={title}
      />
    </div>
  )
}

export default ImageGallery
