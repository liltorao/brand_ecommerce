import { HttpTypes } from "@medusajs/types"
import RatingStars from "@modules/products/components/reviews-section/rating-stars"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
  averageRating?: number
  reviewCount?: number
}

// PDP header block (design_handoff wireframe screen 03): eyebrow
// (category) → product name → rating row. Price/swatch/size/CTA live in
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
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-muted">
          {eyebrow}
        </span>
      )}

      <h1
        className="font-display text-2xl small:text-3xl font-extrabold tracking-tight text-ink"
        data-testid="product-title"
      >
        {product.title}
      </h1>

      <div className="flex items-center gap-2 text-xs text-muted">
        <RatingStars rating={averageRating} size={14} />
        <span data-testid="product-rating">
          {reviewCount > 0
            ? `${averageRating.toFixed(1)} · ${reviewCount} đánh giá`
            : "Chưa có đánh giá"}
        </span>
      </div>
    </div>
  )
}

export default ProductInfo
