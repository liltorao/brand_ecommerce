"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import OrderCard from "../order-card"

// Full order history (`/account/orders`) — same order-card styling as the
// screen 06 tab list, without the status filter.
const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex flex-col gap-4 w-full">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex w-full flex-col items-center gap-4 rounded-none border border-dashed border-line-strong py-14 text-center"
      data-testid="no-orders-container"
    >
      <h2 className="font-display text-lg font-normal text-ink">
        Chưa có đơn hàng nào
      </h2>
      <p className="text-sm text-muted">
        Bạn chưa đặt đơn hàng nào, hãy khám phá bộ sưu tập của Puzzles.
      </p>
      <LocalizedClientLink href="/" className="btn-outline h-[42px] px-6 text-xs">
        Tiếp tục mua sắm
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
