import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import { Pagination } from "@modules/store/components/pagination"
import RefinementList, {
  type CategoryLink,
} from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import MobileFilterBar from "@modules/store/components/mobile-filter-bar"
import Toolbar, { type GridCols } from "@modules/store/components/toolbar"

const PRODUCT_LIMIT = 12

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
}

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  productsIds,
  countryCode,
  sizes,
  colors,
  minPrice,
  maxPrice,
  cols = 3,
  categories = [],
  activeCategoryHref,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string
  productsIds?: string[]
  countryCode: string
  sizes?: string[]
  colors?: string[]
  minPrice?: number
  maxPrice?: number
  cols?: GridCols
  categories?: CategoryLink[]
  activeCategoryHref?: string
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 12,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (categoryId) {
    queryParams["category_id"] = [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  if (sortBy === "created_at") {
    queryParams["order"] = "created_at"
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const {
    response: { products, count },
    facets,
  } = await listProductsWithSort({
    page,
    queryParams,
    sortBy,
    countryCode,
    sizes,
    colors,
    minPrice,
    maxPrice,
  })

  const totalPages = Math.ceil(count / PRODUCT_LIMIT)
  const gridColsClass = cols === 4 ? "medium:grid-cols-4" : "medium:grid-cols-3"

  return (
    <div className="flex flex-col small:flex-row small:items-start gap-6 small:gap-10">
      {/* Desktop rail (mobile uses the MobileFilterBar bottom sheet instead). */}
      <div className="hidden small:block">
        <RefinementList
          sortBy={sortBy || "created_at"}
          categories={categories}
          activeCategoryHref={activeCategoryHref}
          sizes={facets.sizes}
          colors={facets.colors}
          priceMin={facets.priceMin}
          priceMax={facets.priceMax}
          selectedSizes={sizes}
          selectedColors={colors}
          selectedMinPrice={minPrice}
          selectedMaxPrice={maxPrice}
          showSort
          data-testid="refinement-list"
        />
      </div>

      {/* Mobile filter/sort bar + active chips (hi-fi screen 02). */}
      <MobileFilterBar
        count={count}
        sortBy={sortBy || "created_at"}
        categories={categories}
        activeCategoryHref={activeCategoryHref}
        sizes={facets.sizes}
        colors={facets.colors}
        priceMin={facets.priceMin}
        priceMax={facets.priceMax}
        selectedSizes={sizes || []}
        selectedColors={colors || []}
        selectedMinPrice={minPrice}
        selectedMaxPrice={maxPrice}
      />

      <div className="w-full">
        <div className="hidden small:block">
          <Toolbar count={count} sortBy={sortBy || "created_at"} cols={cols} />
        </div>
        {products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <p className="text-sm font-semibold text-ink">
              Không tìm thấy sản phẩm phù hợp
            </p>
            <p className="text-xs text-muted">
              Thử điều chỉnh bộ lọc hoặc xem tất cả sản phẩm.
            </p>
            <LocalizedClientLink href={ROUTES.store} className="btn-outline mt-2 h-10 px-6 text-xs">
              Xem tất cả sản phẩm
            </LocalizedClientLink>
          </div>
        ) : (
          <>
            <ul
              className={`grid grid-cols-2 small:grid-cols-2 ${gridColsClass} gap-x-6 gap-y-8`}
              data-testid="products-list"
            >
              {products.map((p) => (
                <li key={p.id}>
                  <ProductPreview product={p} region={region} />
                </li>
              ))}
            </ul>
            {totalPages > 1 && (
              <Pagination
                data-testid="product-pagination"
                page={page}
                totalPages={totalPages}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
