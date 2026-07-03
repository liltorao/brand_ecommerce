import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import {
  getOrderStatusLabel,
  getOrderStatusTone,
} from "@modules/order/utils/order-status"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const toneClass = {
  accent: "bg-accent text-white",
  ink: "bg-ink text-white",
  muted: "bg-line-strong text-muted",
}

// `showStatus` renders the screen 10 header (order code + status badge +
// meta line). Without it, renders the lighter confirmation-page summary
// (order-completed-template) — order email/date/number only.
const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const orderDate = new Date(order.created_at).toLocaleDateString("vi-VN")

  if (showStatus) {
    const tone = getOrderStatusTone(order)

    return (
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 small:px-10">
        <div>
          <span className="text-lg font-bold text-ink" data-testid="order-id">
            Đơn hàng #{order.display_id}
          </span>
          <p className="mt-1 text-xs text-muted" data-testid="order-date">
            Đặt ngày {orderDate}
            {order.shipping_methods?.[0] &&
              ` · ${(order.shipping_methods[0] as { name?: string }).name}`}
          </p>
        </div>
        <span
          className={clx(
            "rounded-[4px] px-3.5 py-1.5 text-xs font-bold",
            toneClass[tone]
          )}
          data-testid="order-status"
        >
          {getOrderStatusLabel(order)}
        </span>
      </div>
    )
  }

  return (
    <div className="text-sm text-muted">
      <p>
        Chúng tôi đã gửi xác nhận đơn hàng đến{" "}
        <span className="font-semibold text-ink" data-testid="order-email">
          {order.email}
        </span>
        .
      </p>
      <p className="mt-2">
        Ngày đặt: <span data-testid="order-date">{orderDate}</span>
      </p>
      <p className="mt-2">
        Mã đơn hàng: <span data-testid="order-id">{order.display_id}</span>
      </p>
    </div>
  )
}

export default OrderDetails
