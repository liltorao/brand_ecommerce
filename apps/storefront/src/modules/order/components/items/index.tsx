import { HttpTypes } from "@medusajs/types"
import Item from "@modules/order/components/item"
import { getOrderStatusBucket } from "@modules/order/utils/order-status"

type ItemsProps = {
  order: HttpTypes.StoreOrder
  canReview?: boolean
}

// `canReview` (screen 11 entry point) shows a "Viết đánh giá" link per row —
// only once the order has actually been delivered.
const Items = ({ order, canReview }: ItemsProps) => {
  const items = order.items ?? []
  const showReviewLink = canReview ?? getOrderStatusBucket(order) === "delivered"

  return (
    <div className="flex flex-col gap-3" data-testid="products-table">
      {items.length ? (
        items
          .slice()
          .sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1))
          .map((item) => (
            <Item
              key={item.id}
              item={item}
              currencyCode={order.currency_code}
              orderId={order.id}
              canReview={showReviewLink}
            />
          ))
      ) : (
        <p className="text-sm text-muted">Không có sản phẩm nào trong đơn hàng.</p>
      )}
    </div>
  )
}

export default Items
