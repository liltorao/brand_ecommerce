import { getProductPrice } from "@lib/util/get-product-price"
import { isColorOption } from "@lib/util/product-options"
import { listWishlistProductIds } from "@lib/data/wishlist"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WishlistButton from "@modules/products/components/wishlist-button"
import Image from "next/image"
import PreviewPrice from "./price"
import QuickAdd, { QuickAddVariant } from "./quick-add"

// A flat list longer than this would wrap into a wall of buttons; such
// products are chosen on the PDP instead.
const QUICK_ADD_MAX_FLAT = 8

// A variant can be sold when stock isn't tracked, backorders are allowed, or
// stock remains. Unknown stock (quantity not requested by the caller) is
// treated as sellable — the cart rejects it server-side if it isn't.
const isAvailable = (v: HttpTypes.StoreProductVariant) =>
  !v.manage_inventory ||
  !!v.allow_backorder ||
  v.inventory_quantity === undefined ||
  v.inventory_quantity === null ||
  v.inventory_quantity > 0

// Shapes a product's variants for the card's quick-add bar.
//  - one option (or option data not loaded): a flat list of variants;
//  - two options: buttons for one axis, grouped by the other. Colour is the
//    grouping axis when present (swatches on top, sizes below); otherwise the
//    second option groups.
//  - three or more options: no quick add — too much to choose on a card.
const buildQuickAdd = (
  product: HttpTypes.StoreProduct
): { variants: QuickAddVariant[]; groupIsColor: boolean } => {
  const none = { variants: [], groupIsColor: false }

  // Only priced variants can be added to a cart in this region.
  const sellable = (product.variants || []).filter(
    (v) => !!(v as { calculated_price?: unknown }).calculated_price
  )
  if (!sellable.length) return none

  const valuesOf = (v: HttpTypes.StoreProductVariant) =>
    (v.options || [])
      .map((o) => ({ title: o.option?.title ?? "", value: o.value }))
      .filter((o) => o.title && o.value)

  const titles = Array.from(
    new Set(sellable.flatMap((v) => valuesOf(v).map((o) => o.title)))
  )

  if (titles.length === 2) {
    const groupTitle = titles.find(isColorOption) ?? titles[1]
    const labelTitle = titles.find((t) => t !== groupTitle) as string
    const pick = (v: HttpTypes.StoreProductVariant, title: string) =>
      valuesOf(v).find((o) => o.title === title)?.value

    const variants: QuickAddVariant[] = sellable.flatMap((v) => {
      const label = pick(v, labelTitle)
      const group = pick(v, groupTitle)
      return label && group
        ? [{ id: v.id, label, group, available: isAvailable(v) }]
        : []
    })

    return { variants, groupIsColor: isColorOption(groupTitle) }
  }

  if (titles.length > 2 || sellable.length > QUICK_ADD_MAX_FLAT) return none

  return {
    variants: sellable.map((v) => ({
      id: v.id,
      label: valuesOf(v)[0]?.value || v.title || "Thêm",
      available: isAvailable(v),
    })),
    groupIsColor: false,
  }
}

// Fashion product card — used across store listing, related products, and the
// home featured grid (one card, many places → DRY). Server component: the
// hover image swap is CSS-only; only the wishlist heart and the quick-add bar
// are client islands.
//
// Structure: the image block is a positioned box holding the image link plus
// the overlays (badges, heart, quick-add) as siblings of that link, so no
// button is ever nested inside an <a>.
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

  const quickAdd = buildQuickAdd(product)

  const href = ROUTES.product(product.handle)

  return (
    <div className="group relative block">
      <div
        className="relative w-full overflow-hidden bg-surface aspect-[2/3]"
        data-testid="product-wrapper"
      >
        {/* The title link below is the accessible one; this image link is a
            pointer-only duplicate, so it is hidden from AT and the tab order. */}
        <LocalizedClientLink
          href={href}
          className="absolute inset-0 block"
          tabIndex={-1}
          aria-hidden
        >
          {/* Shimmer behind the image — covered once the photo paints. */}
          <div className="absolute inset-0 img-skeleton" aria-hidden />
          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt=""
                fill
                draggable={false}
                quality={70}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover object-center transition-opacity duration-500 ease-out ${
                  secondaryImage ? "group-hover:opacity-0" : ""
                }`}
              />
              {secondaryImage && (
                <Image
                  src={secondaryImage}
                  alt=""
                  fill
                  draggable={false}
                  quality={70}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover object-center opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-ink-subtle text-xs">
              Chưa có ảnh
            </div>
          )}
        </LocalizedClientLink>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex gap-1">
          {isSale && (
            <span className="badge-sale">
              {cheapestPrice?.percentage_diff
                ? `-${cheapestPrice.percentage_diff}%`
                : "Sale"}
            </span>
          )}
          {isNew && <span className="badge-new">Mới</span>}
        </div>

        {/* Wishlist toggle */}
        {!hideWishlist && (
          <div className="absolute right-1 top-1 z-10">
            <WishlistButton
              productId={product.id}
              imageUrl={primaryImage}
              initiallyActive={isWishlisted}
            />
          </div>
        )}

        {quickAdd.variants.length > 0 && (
          <QuickAdd
            variants={quickAdd.variants}
            groupIsColor={quickAdd.groupIsColor}
            imageUrl={primaryImage}
            productTitle={product.title}
          />
        )}
      </div>

      <LocalizedClientLink href={href} className="mt-3 block px-1">
        <h3
          className="font-sans text-[13px] uppercase leading-snug tracking-[0.06em] text-ink line-clamp-2"
          data-testid="product-title"
        >
          {product.title}
        </h3>
        {cheapestPrice && (
          <div className="mt-1.5">
            <PreviewPrice price={cheapestPrice} />
          </div>
        )}
      </LocalizedClientLink>
    </div>
  )
}
