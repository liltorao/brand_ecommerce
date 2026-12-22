import { HttpTypes } from "@medusajs/types"
import RatingStars from "@modules/products/components/reviews-section/rating-stars"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
  averageRating?: number
  reviewCount?: number
}

// PDP header block: eyebrow (category) → product name → rating row (links
// to the reviews section). Price/swatch/size/CTA live in
// ProductActions (needs live pricing + client state); this block is pure
// server-rendered content for SEO/CLS.
const ProductInfo = ({
  product,
  averageRating = 0,
  reviewCount = 0,
}: ProductInfoProps) => {
  const eyebrow = (product.categories ?? [])
    .map((c) => c.name)
    .join(" · ")
    .toUpperCase()

  return (
    <div id="product-info" className="flex flex-col gap-y-3">
      {eyebrow && (
        <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
          {eyebrow}
        </span>
      )}

      <h1
        className="font-display text-[22px] small:text-2xl font-normal uppercase leading-snug tracking-[0.02em] text-ink"
        data-testid="product-title"
      >
        {product.title}
      </h1>

      <a
        href="#reviews"
        className="flex items-center gap-2 text-xs text-muted hover:text-ink transition-colors w-fit"
      >
        <RatingStars rating={averageRating} size={13} />
        <span data-testid="product-rating">
          {reviewCount > 0
            ? `${averageRating.toFixed(1)} · ${reviewCount} đánh giá`
            : "Chưa có đánh giá"}
        </span>
      </a>
    </div>
  )
}

export default ProductInfo
