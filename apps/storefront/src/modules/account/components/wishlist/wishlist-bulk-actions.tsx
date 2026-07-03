"use client"

import { addToCart } from "@lib/data/cart"
import { ShoppingBag } from "@medusajs/icons"
import { toast } from "@medusajs/ui"
import { useParams } from "next/navigation"
import { useState } from "react"

type BulkItem = {
  productId: string
  variantId: string
}

// Header action for the wishlist page: adds the first available variant of
// every saved product to the cart in one click. Sequential adds keep the cart
// workflow happy (each mutates the same cart) and let us report partial success.
const WishlistBulkActions = ({ items }: { items: BulkItem[] }) => {
  const { countryCode } = useParams() as { countryCode: string }
  const [isAdding, setIsAdding] = useState(false)

  if (!items.length) {
    return null
  }

  const handleAddAll = async () => {
    setIsAdding(true)
    let added = 0

    for (const item of items) {
      try {
        await addToCart({
          variantId: item.variantId,
          quantity: 1,
          countryCode,
        })
        added += 1
      } catch {
        // Skip items that can't be added (e.g. out of stock) and keep going.
      }
    }

    setIsAdding(false)

    if (added === 0) {
      toast.error("Không thể thêm sản phẩm vào giỏ")
    } else if (added === items.length) {
      toast.success(`Đã thêm ${added} sản phẩm vào giỏ hàng`)
    } else {
      toast.success(`Đã thêm ${added}/${items.length} sản phẩm vào giỏ`)
    }
  }

  return (
    <button
      type="button"
      onClick={handleAddAll}
      disabled={isAdding}
      className="btn-primary h-[42px] gap-2 px-5 text-xs disabled:opacity-60"
    >
      <ShoppingBag className="h-4 w-4" />
      {isAdding ? "Đang thêm..." : "Thêm tất cả vào giỏ"}
    </button>
  )
}

export default WishlistBulkActions
