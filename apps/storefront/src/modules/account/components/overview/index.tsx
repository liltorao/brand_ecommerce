"use client"

import { useMemo, useState } from "react"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OrderCard from "@modules/account/components/order-card"
import {
  getOrderStatusBucket,
  OrderStatusBucket,
} from "@modules/order/utils/order-status"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const TABS: { key: OrderStatusBucket | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "pending", label: "Chờ xác nhận" },
  { key: "shipping", label: "Đang giao" },
  { key: "delivered", label: "Đã giao" },
  { key: "canceled", label: "Đã hủy" },
]

// Screen 06 "Tài khoản" main content — order-status tabs + order list. This
// is the account landing page (`/account`).
const Overview = ({ customer, orders }: OverviewProps) => {
  const [activeTab, setActiveTab] = useState<OrderStatusBucket | "all">("all")

  // Per-status counts so each tab shows how many orders it holds (empty tabs
  // read "0"), making the status filter self-explanatory.
  const counts = useMemo(() => {
    const base: Record<OrderStatusBucket | "all", number> = {
      all: orders?.length ?? 0,
      pending: 0,
      shipping: 0,
      delivered: 0,
      canceled: 0,
    }
    for (const order of orders ?? []) {
      base[getOrderStatusBucket(order)] += 1
    }
    return base
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (!orders) return []
    if (activeTab === "all") return orders
    return orders.filter((order) => getOrderStatusBucket(order) === activeTab)
  }, [orders, activeTab])

  return (
    <div className="flex flex-col gap-6" data-testid="overview-page-wrapper">
      <div className="flex items-center justify-between gap-2">
        <span
          className="font-display text-xl font-normal text-ink"
          data-testid="welcome-message"
          data-value={customer?.first_name}
        >
          Chào, {customer?.first_name}
        </span>
        <span className="hidden text-xs text-muted small:inline">
          Đăng nhập với:{" "}
          <span
            className="font-semibold text-ink"
            data-testid="customer-email"
            data-value={customer?.email}
          >
            {customer?.email}
          </span>
        </span>
      </div>

      <div className="flex gap-5 overflow-x-auto border-b border-line text-sm font-semibold">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            aria-pressed={activeTab === tab.key}
            className={clx(
              "flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 transition-colors",
              activeTab === tab.key
                ? "border-ink text-ink"
                : "border-transparent text-muted hover:text-ink"
            )}
          >
            {tab.label}
            <span
              className={clx(
                "rounded-none px-1.5 py-0.5 text-[11px] font-bold leading-none transition-colors",
                activeTab === tab.key
                  ? "bg-ink text-white"
                  : "bg-surface text-muted"
              )}
            >
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-4" data-testid="orders-wrapper">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
              <OrderCard order={order} />
            </li>
          ))
        ) : (
          <li
            className="flex flex-col items-center gap-3 rounded-none border border-dashed border-line-strong py-14 text-center"
            data-testid="no-orders-message"
          >
            <span className="text-sm text-muted">
              {orders?.length
                ? "Không có đơn hàng nào ở trạng thái này."
                : "Bạn chưa có đơn hàng nào."}
            </span>
            <LocalizedClientLink href="/" className="btn-outline h-[42px] px-6 text-xs">
              Tiếp tục mua sắm
            </LocalizedClientLink>
          </li>
        )}
      </ul>
    </div>
  )
}

export default Overview
