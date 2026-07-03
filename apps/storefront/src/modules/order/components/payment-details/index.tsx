import { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import { isStripeLike, paymentInfoMap } from "@lib/constants"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

// Standalone payment-method card, kept separate from OrderSummary so the
// checkout confirmation template (order-completed-template) — which shows
// its own totals via CartTotals — can render just the method line.
const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0]?.payments?.[0]

  if (!payment) {
    return null
  }

  const label = paymentInfoMap[payment.provider_id]?.title ?? payment.provider_id

  return (
    <div className="flex flex-col gap-2 rounded-[12px] border border-line p-4">
      <span className="text-xs font-bold uppercase tracking-wide text-ink">
        Thanh toán
      </span>
      <div className="flex items-center gap-2 text-sm text-muted">
        {paymentInfoMap[payment.provider_id]?.icon}
        <span data-testid="payment-method">{label}</span>
      </div>
      <span className="text-xs text-muted" data-testid="payment-amount">
        {isStripeLike(payment.provider_id) && payment.data?.card_last4
          ? `**** **** **** ${payment.data.card_last4}`
          : `${convertToLocale({
              amount: payment.amount,
              currency_code: order.currency_code,
            })} · ${new Date(payment.created_at ?? "").toLocaleString("vi-VN")}`}
      </span>
    </div>
  )
}

export default PaymentDetails
