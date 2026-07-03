import { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import { paymentInfoMap } from "@lib/constants"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

// Screen 10 "THANH TOÁN" card — subtotal/discount/shipping/total plus the
// payment method line, merged into a single warm card as in the wireframe.
const OrderSummary = ({ order }: OrderSummaryProps) => {
  const getAmount = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code: order.currency_code })

  const payment = order.payment_collections?.[0]?.payments?.[0]
  const paymentLabel = payment
    ? paymentInfoMap[payment.provider_id]?.title ?? payment.provider_id
    : null
  const discountTotal = (order.discount_total ?? 0) + (order.gift_card_total ?? 0)

  return (
    <div className="flex flex-col gap-2.5 rounded-[12px] bg-surface p-4">
      <span className="text-xs font-bold uppercase tracking-wide text-ink">
        Thanh toán
      </span>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">Tạm tính</span>
        <span className="text-ink">{getAmount(order.subtotal)}</span>
      </div>
      {discountTotal > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">Giảm giá</span>
          <span className="text-accent">−{getAmount(discountTotal)}</span>
        </div>
      )}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">Vận chuyển</span>
        <span className="text-ink">
          {order.shipping_total ? getAmount(order.shipping_total) : "Miễn phí"}
        </span>
      </div>
      <div className="flex items-center justify-between border-t border-line-strong pt-2.5 text-[15px] font-bold">
        <span className="text-ink">Tổng cộng</span>
        <span className="text-accent" data-testid="order-total">
          {getAmount(order.total)}
        </span>
      </div>
      {paymentLabel && (
        <span className="mt-0.5 text-xs text-muted" data-testid="payment-method">
          {paymentLabel}
        </span>
      )}
    </div>
  )
}

export default OrderSummary
