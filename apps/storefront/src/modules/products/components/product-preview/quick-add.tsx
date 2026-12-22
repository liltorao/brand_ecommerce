"use client"

import { addToCart } from "@lib/data/cart"
import { flyToTarget } from "@lib/util/fly-to-target"
import { toast } from "@medusajs/ui"
import { colorSwatchHex } from "@modules/products/components/product-actions/color-map"
import { useParams } from "next/navigation"
import { useState, useTransition } from "react"

export type QuickAddVariant = {
  id: string
  // What the add button shows — the size for a size × colour product.
  label: string
  // Value on the secondary axis (the colour), when the product has one.
  group?: string
  available: boolean
}

// Add-to-cart straight from a product card: a translucent bar across the
// bottom of the image. A single-option product lists its variants directly; a
// two-option product (size × colour) first shows the colour swatches, then the
// sizes of the selected colour. One click on a size adds it — the product
// image flies into the cart icon, no toast (errors still toast).
//
// Desktop reveals the bar on card hover / keyboard focus. Touch devices have
// no hover, so a small "+" button toggles it instead.
const QuickAdd = ({
  variants,
  groupIsColor,
  imageUrl,
  productTitle,
}: {
  variants: QuickAddVariant[]
  groupIsColor?: boolean
  imageUrl?: string | null
  productTitle: string
}) => {
  const countryCode = useParams().countryCode as string
  const [open, setOpen] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const groups = Array.from(
    new Set(variants.map((v) => v.group).filter((g): g is string => !!g))
  )
  // Start on the first colour that still has something in stock.
  const [group, setGroup] = useState<string | undefined>(
    () =>
      groups.find((g) => variants.some((v) => v.group === g && v.available)) ??
      groups[0]
  )

  const visible = groups.length
    ? variants.filter((v) => v.group === group)
    : variants

  const add = (variant: QuickAddVariant, source: HTMLElement) => {
    // Fired before the request so the animation tracks the click, not the network.
    flyToTarget("cart", source, imageUrl)
    setPendingId(variant.id)

    startTransition(async () => {
      try {
        await addToCart({ variantId: variant.id, quantity: 1, countryCode })
        setOpen(false)
      } catch {
        toast.error("Không thể thêm vào giỏ, vui lòng thử lại")
      } finally {
        setPendingId(null)
      }
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Thêm nhanh ${productTitle} vào giỏ`}
        className="absolute bottom-2 right-2 z-20 flex h-8 w-8 items-center justify-center bg-paper/90 text-lg leading-none text-ink small:hidden"
      >
        {open ? "×" : "+"}
      </button>

      <div
        role="group"
        aria-label={`Thêm nhanh ${productTitle} vào giỏ`}
        className={`absolute inset-x-0 bottom-0 z-10 flex-col items-center gap-2 bg-paper/85 px-2 py-2.5 backdrop-blur-sm ${
          open ? "flex pr-12 small:pr-2" : "hidden"
        } small:flex small:translate-y-full small:opacity-0 small:transition-[transform,opacity] small:duration-300 small:group-hover:translate-y-0 small:group-hover:opacity-100 small:group-focus-within:translate-y-0 small:group-focus-within:opacity-100`}
      >
        {groups.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {groups.map((g) => {
              const hex = groupIsColor ? colorSwatchHex(g) : null
              const selected = g === group
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  aria-pressed={selected}
                  aria-label={g}
                  title={g}
                  className={
                    hex
                      ? `h-5 w-5 border transition-shadow ${
                          selected
                            ? "border-ink ring-1 ring-ink ring-offset-1 ring-offset-paper"
                            : "border-line-strong"
                        }`
                      : `px-2 py-1 text-[11px] uppercase tracking-[0.06em] ${
                          selected ? "bg-ink text-white" : "text-ink"
                        }`
                  }
                  style={hex ? { backgroundColor: hex } : undefined}
                >
                  {hex ? null : g}
                </button>
              )
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-1">
          {visible.map((variant) => (
            <button
              key={variant.id}
              type="button"
              disabled={!variant.available || pendingId !== null}
              onClick={(e) => add(variant, e.currentTarget)}
              title={variant.available ? undefined : "Hết hàng"}
              className="min-w-[36px] px-2 py-1.5 text-[12px] uppercase tracking-[0.06em] text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:text-faint disabled:line-through disabled:hover:bg-transparent disabled:hover:text-faint"
            >
              {pendingId === variant.id ? "…" : variant.label}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

export default QuickAdd
