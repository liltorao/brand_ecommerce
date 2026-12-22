import { HttpTypes } from "@medusajs/types"

import { convertToLocale } from "./money"

// Free shipping: an order whose items total at least this amount (VND, as-is)
// ships free. The backend applies it as a conditional shipping-option price —
// keep it equal to FREE_SHIPPING_THRESHOLD_VND in
// apps/backend/src/scripts/shared/vn-shipping.ts. Kept in its own small module
// so client components can import it without pulling in anything else. Every place that states the
// promise reads these two values; never hardcode "500K" in a component.
export const FREE_SHIPPING_THRESHOLD = 500000
export const FREE_SHIPPING_LABEL = `${FREE_SHIPPING_THRESHOLD / 1000}K`

// Shipping line for order summaries. Before a delivery method is chosen the
// cart has no shipping amount yet, so "free" may only be shown when the items
// already qualify for free shipping — otherwise the fee would appear to grow
// at the last step.
export const shippingSummaryLabel = (
  cart: Pick<
    HttpTypes.StoreCart,
    "shipping_methods" | "shipping_subtotal" | "item_total" | "currency_code"
  >
) => {
  const shippingTotal = cart.shipping_subtotal ?? 0
  if (shippingTotal > 0) {
    return convertToLocale({
      amount: shippingTotal,
      currency_code: cart.currency_code,
    })
  }
  // item_total (after discounts) is what the backend rule compares.
  const qualifies = (cart.item_total ?? 0) >= FREE_SHIPPING_THRESHOLD
  if (cart.shipping_methods?.length || qualifies) {
    return "Miễn phí"
  }
  return "Tính ở bước giao hàng"
}
