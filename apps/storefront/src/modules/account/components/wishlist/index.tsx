import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import WishlistBulkActions from "./wishlist-bulk-actions"
import WishlistItemActions from "./wishlist-item-actions"

type WishlistProps = {
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}

// Screen 12 "Yêu thích" — title + count, 4-col product grid reusing the
// shared product-preview card with a heart/add-to-cart overlay, or the empty
// state while the wishlist backend module doesn't exist yet.
const Wishlist = ({ products, region }: WishlistProps) => {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-2xl">
          ♡
        </div>
        <h1 className="font-display text-lg font-normal text-ink">
          Chưa có sản phẩm yêu thích
        </h1>
        <p className="max-w-[360px] text-sm text-muted">
          Lưu lại những sản phẩm bạn thích để dễ dàng tìm lại và mua sau.
        </p>
        <LocalizedClientLink href="/" className="btn-primary h-[46px] px-6 text-xs">
          Khám phá sản phẩm
        </LocalizedClientLink>
      </div>
    )
  }

  // First variant of each product for the bulk "add all to cart" action.
  const bulkItems = products
    .map((p) => ({ productId: p.id, variantId: p.variants?.[0]?.id }))
    .filter((i): i is { productId: string; variantId: string } =>
      Boolean(i.variantId)
    )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-lg font-normal text-ink">
          Sản phẩm yêu thích ({products.length})
        </h1>
        <WishlistBulkActions items={bulkItems} />
      </div>
      <div className="grid grid-cols-2 gap-4 small:grid-cols-4">
        {products.map((product) => (
          <div key={product.id} className="relative">
            <ProductPreview product={product} region={region} hideWishlist />
            <WishlistItemActions
              productId={product.id}
              variantId={product.variants?.[0]?.id}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default Wishlist
