"use client"

import { useState, useTransition } from "react"
import { useParams } from "next/navigation"
import { Heart, ShoppingBag } from "@medusajs/icons"
import { addToCart } from "@lib/data/cart"
import { removeFromWishlist } from "@lib/data/wishlist"
import { clx } from "@modules/common/components/ui"

type WishlistItemActionsProps = {
  productId: string
  variantId?: string | null
}

// Screen 12 card overlay — filled heart (remove from wishlist) + "Thêm vào
// giỏ" quick-add. The heart optimistically hides the card and reverts if the
// DELETE call fails.
const WishlistItemActions = ({ productId, variantId }: WishlistItemActionsProps) => {
  const { countryCode } = useParams() as { countryCode: string }
  const [isRemoved, setIsRemoved] = useState(false)
  const [addState, setAddState] = useState<"idle" | "adding" | "added" | "error">(
    "idle"
  )
  const [, startTransition] = useTransition()

  const handleRemove = () => {
    setIsRemoved(true)
    startTransition(async () => {
      const res = await removeFromWishlist(productId)
      if (!res.ok) {
        setIsRemoved(false)
      }
    })
  }

  const handleAddToCart = async () => {
    if (!variantId) {
      setAddState("error")
      return
    }

    setAddState("adding")
    try {
      await addToCart({ variantId, quantity: 1, countryCode })
      setAddState("added")
    } catch {
      setAddState("error")
    }
  }

  if (isRemoved) {
    return null
  }

  return (
    <>
      <button
        type="button"
        onClick={handleRemove}
        aria-label="Bỏ khỏi yêu thích"
        className="absolute right-2 top-2 z-[1] flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white text-accent shadow-[0_4px_10px_-4px_rgba(0,0,0,0.3)]"
      >
        <Heart fill="currentColor" className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={addState === "adding"}
        className={clx(
          "btn-primary mt-2 h-[34px] w-full gap-1.5 text-[11px]",
          addState === "adding" && "opacity-60"
        )}
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        {addState === "added"
          ? "Đã thêm vào giỏ"
          : addState === "error"
            ? "Không thể thêm"
            : addState === "adding"
              ? "Đang thêm..."
              : "Thêm vào giỏ"}
      </button>
    </>
  )
}

export default WishlistItemActions
