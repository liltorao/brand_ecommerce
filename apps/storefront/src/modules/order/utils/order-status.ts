import { HttpTypes } from "@medusajs/types"

// Maps Medusa's fulfillment/order status onto the 4 buckets shown in the
// Routine wireframe (06 Tài khoản / 10 Chi tiết đơn hàng): Chờ xác nhận,
// Đang giao, Đã giao, Đã hủy. Kept as a single source of truth so the account
// order list, order card, and order detail tracker never drift apart.
export type OrderStatusBucket = "pending" | "shipping" | "delivered" | "canceled"

export const ORDER_STATUS_LABEL: Record<OrderStatusBucket, string> = {
  pending: "Chờ xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  canceled: "Đã hủy",
}

export function getOrderStatusBucket(
  order: HttpTypes.StoreOrder
): OrderStatusBucket {
  if (order.status === "canceled" || order.fulfillment_status === "canceled") {
    return "canceled"
  }

  if (order.fulfillment_status === "delivered") {
    return "delivered"
  }

  if (
    order.fulfillment_status === "shipped" ||
    order.fulfillment_status === "partially_shipped" ||
    order.fulfillment_status === "partially_delivered" ||
    order.fulfillment_status === "fulfilled" ||
    order.fulfillment_status === "partially_fulfilled"
  ) {
    return "shipping"
  }

  return "pending"
}

export function getOrderStatusLabel(order: HttpTypes.StoreOrder): string {
  return ORDER_STATUS_LABEL[getOrderStatusBucket(order)]
}

// Badge color family — accent (in-progress), ink (completed), muted (canceled).
export function getOrderStatusTone(
  order: HttpTypes.StoreOrder
): "accent" | "ink" | "muted" {
  const bucket = getOrderStatusBucket(order)

  if (bucket === "canceled") {
    return "muted"
  }

  if (bucket === "delivered") {
    return "ink"
  }

  return "accent"
}

export type OrderTrackerStep = {
  label: string
  state: "done" | "current" | "upcoming"
}

const TRACKER_LABELS = ["Đã đặt", "Xác nhận", "Đang giao", "Đã giao"]

// Returns the 4 tracker steps from screen 10 with their completion state,
// derived from fulfillment_status. Canceled orders still render the tracker
// (only "Đã đặt" is done) — the canceled badge next to it communicates that
// the order stopped progressing.
export function getOrderTrackerSteps(
  order: HttpTypes.StoreOrder
): OrderTrackerStep[] {
  const bucket = getOrderStatusBucket(order)

  let doneCount = 1
  let currentIndex = -1

  if (bucket === "pending") {
    doneCount = 1
    currentIndex = 1
  } else if (bucket === "shipping") {
    doneCount = 2
    currentIndex = 2
  } else if (bucket === "delivered") {
    doneCount = 4
    currentIndex = -1
  }

  return TRACKER_LABELS.map((label, i) => ({
    label,
    state: i < doneCount ? "done" : i === currentIndex ? "current" : "upcoming",
  }))
}
