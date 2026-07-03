"use client"

import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title: string
}

// PDP gallery (design_handoff wireframe screen 03): vertical thumbnail rail +
// main image with hover zoom, plus a dot indicator that takes over on
// small screens where the thumbnail rail is hidden. Fixed 3:4 aspect ratios
// throughout to avoid layout shift while images load.
const ImageGallery = ({ images, title }: ImageGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%")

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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoomOrigin(`${x}% ${y}%`)
  }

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

      {/* Main image — hover zoom */}
      <div className="flex-1 min-w-0">
        <div
          className="group relative aspect-[3/4] w-full overflow-hidden bg-surface cursor-zoom-in"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoomOrigin("50% 50%")}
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
              className="object-cover object-center transition-transform duration-300 ease-out small:group-hover:scale-[1.7]"
              style={{ transformOrigin: zoomOrigin }}
            />
          )}
        </div>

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
    </div>
  )
}

export default ImageGallery
