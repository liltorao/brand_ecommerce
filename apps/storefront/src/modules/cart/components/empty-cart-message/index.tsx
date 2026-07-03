import { listProducts } from "@lib/data/products"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

// Empty cart state (design_handoff screen 09 "Giỏ hàng trống"): centered icon
// + copy + CTA, plus a "Có thể bạn thích" grid of real recommended products
// so the empty state still drives discovery instead of a dead end.
const EmptyCartMessage = async ({
  region,
}: {
  region: HttpTypes.StoreRegion
}) => {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      limit: 4,
      fields: "*images,*variants.calculated_price,+created_at",
    },
  })

  return (
    <div className="flex flex-col" data-testid="empty-cart-message">
      <div className="flex flex-col items-center text-center py-16 small:py-20 px-6">
        <div className="w-24 h-24 rounded-full bg-surface flex items-center justify-center text-4xl">
          🛍
        </div>

        <h1 className="text-xl font-bold text-ink mt-6 mb-2">
          Giỏ hàng đang trống
        </h1>

        <p className="text-sm text-muted max-w-md leading-relaxed mb-7">
          Hãy khám phá bộ sưu tập mới nhất và thêm những món đồ bạn yêu thích
          vào giỏ hàng.
        </p>

        <LocalizedClientLink href={ROUTES.store}>
          <button className="btn-primary w-[240px]">
            TIẾP TỤC MUA SẮM
          </button>
        </LocalizedClientLink>
      </div>

      {products.length > 0 && (
        <div className="border-t border-line pt-8">
          <h2 className="text-sm font-bold uppercase tracking-[0.05em] text-ink mb-5">
            Có thể bạn thích
          </h2>
          <div className="grid grid-cols-2 small:grid-cols-4 gap-4 small:gap-6">
            {products.map((product) => (
              <ProductPreview key={product.id} product={product} region={region} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default EmptyCartMessage
