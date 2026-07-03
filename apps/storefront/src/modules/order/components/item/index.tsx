import { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreOrderLineItem
  currencyCode: string
  orderId?: string
  canReview?: boolean
}

// Screen 10 product row: thumbnail + name/variant + line total (no table
// chrome — matches the card list in the wireframe). Delivered orders show a
// "Viết đánh giá" link into the screen 11 review form.
const Item = ({ item, currencyCode, orderId, canReview }: ItemProps) => {
  return (
    <div
      className="flex items-center gap-3.5 rounded-[12px] border border-line p-3.5"
      data-testid="product-row"
    >
      <div className="w-[56px] shrink-0">
        <Thumbnail thumbnail={item.thumbnail} size="square" />
      </div>

      <div className="flex-1">
        <p
          className="text-sm font-semibold text-ink"
          data-testid="product-name"
        >
          {item.product_title ?? item.title}
        </p>
        <p className="mt-1 text-xs text-muted" data-testid="product-variant">
          {item.variant_title ? `${item.variant_title} · ` : ""}x
          <span data-testid="product-quantity">{item.quantity}</span>
        </p>
        {canReview && orderId && (
          <LocalizedClientLink
            href={ROUTES.reviewForm(orderId, item.id)}
            className="mt-1 inline-block text-xs font-semibold text-accent underline"
          >
            Viết đánh giá
          </LocalizedClientLink>
        )}
      </div>

      <span className="text-sm font-semibold text-ink" data-testid="product-price">
        {convertToLocale({
          amount: item.total ?? 0,
          currency_code: currencyCode,
        })}
      </span>
    </div>
  )
}

export default Item
