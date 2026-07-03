import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Items from "@modules/order/components/items"
import OrderActions from "@modules/order/components/order-actions"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import OrderTracker from "@modules/order/components/order-tracker"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

// Screen 10 "Chi tiết đơn hàng" — breadcrumb, order header + status badge,
// 4-step tracker, 2-column body (products / address + payment summary +
// actions).
const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  return (
    <div
      className="overflow-hidden rounded-[16px] border border-line bg-paper"
      data-testid="order-details-container"
    >
      <div className="px-6 pt-3.5 text-xs text-muted small:px-10">
        <LocalizedClientLink href="/" className="hover:text-ink">
          Trang chủ
        </LocalizedClientLink>{" "}
        /{" "}
        <LocalizedClientLink href={ROUTES.account} className="hover:text-ink">
          Tài khoản
        </LocalizedClientLink>{" "}
        / <span className="font-semibold text-ink">Đơn #{order.display_id}</span>
      </div>

      <OrderDetails order={order} showStatus />
      <OrderTracker order={order} />

      <div className="grid grid-cols-1 gap-6 p-6 small:grid-cols-[1fr_340px] small:p-10">
        <div className="flex flex-col gap-3.5">
          <span className="text-sm font-bold text-ink">
            Sản phẩm ({order.items?.length ?? 0})
          </span>
          <Items order={order} />
        </div>

        <div className="flex flex-col gap-3.5">
          <ShippingDetails order={order} />
          <OrderSummary order={order} />
          <OrderActions order={order} />
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
