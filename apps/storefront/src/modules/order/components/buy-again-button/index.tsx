"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { addToCart } from "@lib/data/cart"
import { clx } from "@modules/common/components/ui"

type BuyAgainButtonProps = {
  order: HttpTypes.StoreOrder
  /** Applied to the wrapping element (e.g. `flex-1`), not the button itself. */
  className?: string
  buttonClassName?: string
}

// Shared "Mua lại" behavior — re-adds every line item's variant to the cart
// then navigates to /cart. Used by the account order list (screen 06) and
// the order-detail action row (screen 10).
const BuyAgainButton = ({ order, className, buttonClassName }: BuyAgainButtonProps) => {
  const { countryCode } = useParams() as { countryCode: string }
  const router = useRouter()
  const [isBuyingAgain, setIsBuyingAgain] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    const lineItems = (order.items ?? []).filter((item) => item.variant_id)

    if (!lineItems.length) {
      setError("Không có sản phẩm nào có thể mua lại.")
      return
    }

    setError(null)
    setIsBuyingAgain(true)

    try {
      for (const item of lineItems) {
        await addToCart({
          variantId: item.variant_id as string,
          quantity: item.quantity,
          countryCode,
        })
      }
      router.push(`/${countryCode}/cart`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể mua lại đơn hàng này.")
      setIsBuyingAgain(false)
    }
  }

  return (
    <div className={clx("flex flex-col items-end gap-1", className)}>
      <button
        type="button"
        onClick={handleClick}
        disabled={isBuyingAgain}
        className={clx(
          "btn-primary w-full",
          isBuyingAgain && "opacity-60",
          buttonClassName
        )}
      >
        {isBuyingAgain ? "Đang thêm..." : "Mua lại"}
      </button>
      {error && <p className="text-xs text-accent">{error}</p>}
    </div>
  )
}

export default BuyAgainButton
