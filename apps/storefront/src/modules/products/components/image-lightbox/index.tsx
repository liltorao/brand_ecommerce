"use client"

import { Dialog, Transition } from "@headlessui/react"
import { HttpTypes } from "@medusajs/types"
import ChevronDown from "@modules/common/icons/chevron-down"
import X from "@modules/common/icons/x"
import Image from "next/image"
import { Fragment, useCallback, useEffect, useRef, useState } from "react"

type ImageLightboxProps = {
  images: HttpTypes.StoreProductImage[]
  index: number
  onIndexChange: (index: number) => void
  open: boolean
  onClose: () => void
  title: string
}

// Fullscreen product-image viewer opened by clicking the PDP main image. Shows
// one image at a time (contained to the viewport), lets the user click to
// toggle a magnified view that pans with the cursor, and navigate between
// images via arrows, keyboard, thumbnails or the wheel.
const ImageLightbox = ({
  images,
  index,
  onIndexChange,
  open,
  onClose,
  title,
}: ImageLightboxProps) => {
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState("50% 50%")
  const stageRef = useRef<HTMLDivElement>(null)

  const count = images.length
  const safeIndex = Math.min(index, count - 1)
  const active = images[safeIndex]

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return
      setZoomed(false)
      onIndexChange((safeIndex + delta + count) % count)
    },
    [count, safeIndex, onIndexChange]
  )

  // Reset the magnified state whenever the viewer opens or the image changes so
  // a new image always starts un-zoomed.
  useEffect(() => {
    setZoomed(false)
    setOrigin("50% 50%")
  }, [safeIndex, open])

  // Arrow-key navigation while open (Esc is handled by Dialog's onClose).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, go])

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setOrigin(`${x}% ${y}%`)
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (zoomed) return
    go(e.deltaY > 0 ? 1 : -1)
  }

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[90]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/95" aria-hidden />
        </Transition.Child>

        <div className="fixed inset-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-[0.98]"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-[0.98]"
          >
            <Dialog.Panel className="relative flex h-full w-full flex-col">
              {/* Top bar: counter + close */}
              <div className="flex items-center justify-between px-4 py-4 text-white small:px-6">
                <span className="text-sm font-semibold tabular-nums">
                  {safeIndex + 1} / {count}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  aria-label="Đóng"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Stage — clicking the empty area around the photo closes the
                  viewer; clicking the photo itself toggles the magnifier. */}
              <div
                onClick={onClose}
                className="relative flex min-h-0 flex-1 items-center justify-center px-2 small:px-16"
              >
                {count > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      go(-1)
                    }}
                    className="absolute left-2 z-[1] flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 small:left-4"
                    aria-label="Ảnh trước"
                  >
                    <ChevronDown className="rotate-90" />
                  </button>
                )}

                <div
                  ref={stageRef}
                  onClick={(e) => {
                    e.stopPropagation()
                    setZoomed((z) => !z)
                  }}
                  onMouseMove={handleMove}
                  onMouseLeave={() => setOrigin("50% 50%")}
                  onWheel={handleWheel}
                  className={
                    "relative h-full w-full max-w-4xl select-none overflow-hidden " +
                    (zoomed ? "cursor-zoom-out" : "cursor-zoom-in")
                  }
                >
                  {active?.url && (
                    <Image
                      key={active.id}
                      src={active.url}
                      alt={`${title} — ảnh ${safeIndex + 1}`}
                      fill
                      quality={90}
                      priority
                      sizes="100vw"
                      className="object-contain transition-transform duration-300 ease-out motion-reduce:transition-none"
                      style={{
                        transform: zoomed ? "scale(2.2)" : "scale(1)",
                        transformOrigin: origin,
                      }}
                    />
                  )}
                </div>

                {count > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      go(1)
                    }}
                    className="absolute right-2 z-[1] flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 small:right-4"
                    aria-label="Ảnh sau"
                  >
                    <ChevronDown className="-rotate-90" />
                  </button>
                )}
              </div>

              {/* Thumbnail strip */}
              {count > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto px-4 py-4">
                  {images.map((image, i) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => {
                        setZoomed(false)
                        onIndexChange(i)
                      }}
                      className={
                        "relative aspect-[3/4] h-16 shrink-0 overflow-hidden rounded-[6px] border-2 transition-colors " +
                        (i === safeIndex
                          ? "border-white"
                          : "border-transparent opacity-60 hover:opacity-100")
                      }
                      aria-label={`Ảnh ${i + 1}`}
                      aria-current={i === safeIndex}
                    >
                      {image.url && (
                        <Image
                          src={image.url}
                          alt=""
                          aria-hidden
                          fill
                          quality={50}
                          sizes="64px"
                          className="object-cover object-center"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  )
}

export default ImageLightbox
