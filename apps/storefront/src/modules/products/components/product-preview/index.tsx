import { getProductPrice } from "@lib/util/get-product-price"
import { listWishlistProductIds } from "@lib/data/wishlist"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WishlistButton from "@modules/products/components/wishlist-button"
import Image from "next/image"
import PreviewPrice from "./price"

// Fashion product card — used across store listing, related products, and the
// home featured grid (one card, many places → DRY). Pure server component:
// the hover image swap is CSS-only (no client JS).
export default async function ProductPreview({
  product,
  isFeatured,
  hideWishlist,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  // Suppress the built-in heart when the surrounding page supplies its own
  // wishlist control (e.g. the wishlist page's remove overlay).
  hideWishlist?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({ product })

  // Reflects saved state on the heart. For guests this returns [] with no
  // network call; for signed-in customers Next dedupes the cached wishlist
  // fetch so all cards in a grid share one request.
  const wishlistIds = hideWishlist ? [] : await listWishlistProductIds()
  const isWishlisted = wishlistIds.includes(product.id)

  const primaryImage = product.thumbnail || product.images?.[0]?.url
  const secondaryImage = product.images?.find(
    (i) => i.url !== primaryImage
  )?.url

  const isSale = cheapestPrice?.price_type === "sale"
  const isNew =
    !!product.created_at &&
    Date.now() - new Date(product.created_at).getTime() <
      1000 * 60 * 60 * 24 * 30

  return (
    <div className="group relative block">
      <LocalizedClientLink
        href={ROUTES.product(product.handle)}
        className="block"
      >
        <div
          className="relative w-full overflow-hidden rounded-[10px] bg-surface aspect-[3/4]"
          data-testid="product-wrapper"
        >
          {/* Shimmer behind the image — covered once the photo paints. */}
          <div className="absolute inset-0 img-skeleton" aria-hidden />
          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.title}
                fill
                draggable={false}
                quality={70}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover object-center transition-[opacity,transform] duration-500 ease-out group-hover:opacity-0 group-hover:scale-[1.04]"
              />
              {secondaryImage && (
                <Image
                  src={secondaryImage}
                  alt=""
                  aria-hidden
                  fill
                  draggable={false}
                  quality={70}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover object-center opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.04]"
                />
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-ink-subtle text-xs">
              No image
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {isNew && <span className="badge-new">New</span>}
            {isSale && <span className="badge-sale">Sale</span>}
          </div>
        </div>

        <div className="mt-3 flex items-start justify-between gap-x-2">
          <h3
            className="text-sm text-ink leading-snug line-clamp-2 transition-colors group-hover:text-accent"
            data-testid="product-title"
          >
            {product.title}
          </h3>
          {cheapestPrice && (
            <div className="shrink-0 text-right">
              <PreviewPrice price={cheapestPrice} />
            </div>
          )}
        </div>
      </LocalizedClientLink>

      {/* Wishlist toggle — sibling of the link (never nested in an <a>). */}
      {!hideWishlist && (
        <div className="absolute right-2 top-2 z-10">
          <WishlistButton
            productId={product.id}
            imageUrl={primaryImage}
            initiallyActive={isWishlisted}
          />
        </div>
      )}
    </div>
  )
}
