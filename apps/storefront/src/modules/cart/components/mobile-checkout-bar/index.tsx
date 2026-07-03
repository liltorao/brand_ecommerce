"use client"

import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

// Sticky mobile checkout bar for the cart (design_handoff hi-fi screen 04):
// running total + primary "THANH TOÁN" CTA pinned above the home indicator.
// Mobile-only; desktop keeps the sticky summary panel.
function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) return "address"
  if (cart?.shipping_methods?.length === 0) return "delivery"
  return "payment"
}

const CartMobileCheckoutBar = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const total = cart.total ?? 0

  return (
    <div className="sticky-bottom-bar small:hidden px-4 pt-3">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-[11px] text-muted">Tổng cộng</span>
          <span className="text-lg font-bold text-ink">
            {convertToLocale({ amount: total, currency_code: cart.currency_code })}
          </span>
        </div>
        <LocalizedClientLink
          href={"/checkout?step=" + getCheckoutStep(cart)}
          className="ml-auto"
          data-testid="mobile-checkout-button"
        >
          <button className="btn-primary h-[52px] px-10">THANH TOÁN</button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default CartMobileCheckoutBar
