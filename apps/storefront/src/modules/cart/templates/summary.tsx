"use client"

import { convertToLocale } from "@lib/util/money"
import { ROUTES } from "@lib/routes"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Row = ({
  label,
  value,
  emphasis,
}: {
  label: string
  value: React.ReactNode
  emphasis?: boolean
}) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted">{label}</span>
    <span className={emphasis ? "text-accent font-medium" : "text-ink"}>
      {value}
    </span>
  </div>
)

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)
  const currency_code = cart.currency_code

  const subtotal = cart.item_subtotal ?? 0
  const discountTotal = cart.discount_total ?? 0
  const shippingTotal = cart.shipping_subtotal ?? 0
  const total = cart.total ?? 0

  return (
    <div className="flex flex-col gap-y-4 bg-surface rounded-[14px] p-5">
      <span className="text-sm font-bold text-ink tracking-wide">
        TÓM TẮT ĐƠN HÀNG
      </span>

      <DiscountCode cart={cart} />

      <div className="flex flex-col gap-y-2.5 border-t border-line-strong pt-4">
        <Row
          label="Tạm tính"
          value={convertToLocale({ amount: subtotal, currency_code })}
        />
        {discountTotal > 0 && (
          <Row
            label="Giảm giá"
            emphasis
            value={`−${convertToLocale({
              amount: discountTotal,
              currency_code,
            })}`}
          />
        )}
        <Row
          label="Phí vận chuyển"
          value={
            shippingTotal > 0
              ? convertToLocale({ amount: shippingTotal, currency_code })
              : "Miễn phí"
          }
        />
      </div>

      <div className="flex items-center justify-between border-t border-line-strong pt-4">
        <span className="text-base font-bold text-ink">Tổng cộng</span>
        <span className="text-lg font-bold text-accent">
          {convertToLocale({ amount: total, currency_code })}
        </span>
      </div>

      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <button className="btn-primary w-full">TIẾN HÀNH THANH TOÁN</button>
      </LocalizedClientLink>

      <LocalizedClientLink
        href={ROUTES.store}
        className="text-center text-xs text-muted hover:text-ink transition-colors"
      >
        ← Tiếp tục mua sắm
      </LocalizedClientLink>
    </div>
  )
}

export default Summary
