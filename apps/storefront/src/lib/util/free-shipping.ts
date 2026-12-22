import { HttpTypes } from "@medusajs/types"

import { convertToLocale } from "./money"

// Free shipping: an order whose items total at least the threshold (VND,
// as-is) ships free. The operator sets the threshold in admin → "Nội dung cửa
// hàng"; saving it there also moves the backend's shipping price rule, and the
// storefront reads it through getStorefrontContent(). The constant below is
// only the fallback for when the backend cannot be reached (it equals the
// seed default, FREE_SHIPPING_THRESHOLD_VND in the backend). Never hardcode
// "500K" in a component.
export const FREE_SHIPPING_THRESHOLD = 500000

// Short form used in copy: 500000 → "500K"; amounts that are not whole
// thousands are written out in full.
export const freeShippingLabel = (threshold: number) =>
  threshold % 1000 === 0
    ? `${threshold / 1000}K`
    : convertToLocale({ amount: threshold, currency_code: "vnd" })

// Shipping line for order summaries. Before a delivery method is chosen the
// cart has no shipping amount yet, so "free" may only be shown when the items
// already qualify for free shipping — otherwise the fee would appear to grow
// at the last step.
export const shippingSummaryLabel = (
  cart: Pick<
    HttpTypes.StoreCart,
    "shipping_methods" | "shipping_subtotal" | "item_total" | "currency_code"
  >,
  threshold: number
) => {
  const shippingTotal = cart.shipping_subtotal ?? 0
  if (shippingTotal > 0) {
    return convertToLocale({
      amount: shippingTotal,
      currency_code: cart.currency_code,
    })
  }
  // item_total (after discounts) is what the backend rule compares.
  const qualifies = (cart.item_total ?? 0) >= threshold
  if (cart.shipping_methods?.length || qualifies) {
    return "Miễn phí"
  }
  return "Tính ở bước giao hàng"
}
