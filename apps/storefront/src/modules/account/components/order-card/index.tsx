import { useMemo } from "react"
import { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import { ROUTES } from "@lib/routes"
import { clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import BuyAgainButton from "@modules/order/components/buy-again-button"
import {
  getOrderStatusLabel,
  getOrderStatusTone,
} from "@modules/order/utils/order-status"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const toneClass = {
  accent: "bg-accent text-white",
  ink: "bg-ink text-white",
  muted: "bg-line-strong text-muted",
}

// Screen 06 order row — mã đơn + status badge, thumbnail/name/qty, total,
// "Xem chi tiết" / "Mua lại" actions.
const OrderCard = ({ order }: OrderCardProps) => {
  const itemCount = useMemo(
    () => order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0,
    [order]
  )
  const tone = getOrderStatusTone(order)

  return (
    <div
      className="flex flex-col gap-3 rounded-[12px] border border-line p-4"
      data-testid="order-card"
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <span className="text-xs text-muted">
          Mã đơn:{" "}
          <span
            className="font-semibold text-ink"
            data-testid="order-display-id"
          >
            #{order.display_id}
          </span>
        </span>
        <span
          className={clx("rounded-[3px] px-2.5 py-1 text-[11px] font-bold", toneClass[tone])}
        >
          {getOrderStatusLabel(order)}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-14 shrink-0">
          <Thumbnail thumbnail={order.items?.[0]?.thumbnail} size="square" />
        </div>
        <div className="flex-1">
          <p className="line-clamp-1 text-sm font-semibold text-ink" data-testid="item-title">
            {order.items?.[0]?.product_title ?? order.items?.[0]?.title}
          </p>
          <p className="mt-1 text-xs text-muted" data-testid="item-quantity">
            {itemCount} sản phẩm
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <span className="text-xs text-muted">Tổng tiền</span>
          <span className="text-sm font-bold text-accent" data-testid="order-amount">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-2.5">
        <LocalizedClientLink
          href={ROUTES.orderDetails(order.id)}
          className="btn-outline h-9 px-4 text-xs"
          data-testid="order-details-link"
        >
          Xem chi tiết
        </LocalizedClientLink>
        <BuyAgainButton order={order} buttonClassName="h-9 px-4 text-xs" />
      </div>
    </div>
  )
}

export default OrderCard
