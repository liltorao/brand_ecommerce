import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import ReviewForm from "./review-form"

type ReviewTemplateProps = {
  order: HttpTypes.StoreOrder
  item: HttpTypes.StoreOrderLineItem
}

// Screen 11 "Đánh giá" — mini product card + review form, centered card
// layout matching the wireframe.
const ReviewTemplate = ({ order, item }: ReviewTemplateProps) => {
  return (
    <div className="mx-auto flex max-w-[420px] flex-col gap-6">
      <div className="text-xs text-muted">
        <LocalizedClientLink href={ROUTES.account} className="hover:text-ink">
          Tài khoản
        </LocalizedClientLink>{" "}
        /{" "}
        <LocalizedClientLink
          href={ROUTES.orderDetails(order.id)}
          className="hover:text-ink"
        >
          Đơn #{order.display_id}
        </LocalizedClientLink>{" "}
        / <span className="font-semibold text-ink">Đánh giá</span>
      </div>

      <div className="flex items-center gap-3.5 border-b border-line pb-5">
        <div className="w-[60px] shrink-0">
          <Thumbnail thumbnail={item.thumbnail} size="square" />
        </div>
        <div>
          <p className="text-sm font-bold text-ink">
            {item.product_title ?? item.title}
          </p>
          {item.variant_title && (
            <p className="mt-1 text-xs text-muted">{item.variant_title}</p>
          )}
        </div>
      </div>

      <ReviewForm
        productId={item.product_id ?? ""}
        orderId={order.id}
        itemId={item.id}
      />
    </div>
  )
}

export default ReviewTemplate
