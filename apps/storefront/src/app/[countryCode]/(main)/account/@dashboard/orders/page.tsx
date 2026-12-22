import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import Divider from "@modules/common/components/divider"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Đơn hàng",
  description: "Toàn bộ lịch sử đơn hàng của bạn.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-6 flex flex-col gap-y-2">
        <h1 className="font-display text-xl font-normal text-ink">Đơn hàng</h1>
        <p className="text-sm text-muted">
          Xem toàn bộ đơn hàng và trạng thái giao hàng của bạn.
        </p>
      </div>
      <div>
        <OrderOverview orders={orders} />
        <Divider className="mb-8 mt-8" />
        <TransferRequestForm />
      </div>
    </div>
  )
}
