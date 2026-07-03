import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"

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

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const currency_code = cart.currency_code
  const subtotal = cart.item_subtotal ?? 0
  const discountTotal = cart.discount_total ?? 0
  const shippingTotal = cart.shipping_subtotal ?? 0
  const total = cart.total ?? 0
  const totalItems =
    cart.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0

  return (
    <div className="w-full bg-surface rounded-[14px] p-5 flex flex-col gap-4">
      <span className="text-sm font-bold text-ink tracking-wide">
        ĐƠN HÀNG ({totalItems})
      </span>

      <ItemsPreviewTemplate cart={cart} />

      <DiscountCode cart={cart} />

      <div className="flex flex-col gap-2.5 border-t border-line-strong pt-4">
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
          label="Vận chuyển"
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
    </div>
  )
}

export default CheckoutSummary
