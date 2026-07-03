import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import { Pagination } from "@modules/store/components/pagination"
import SortProductsClient from "@modules/search/components/sort-products-client"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

const PRODUCT_LIMIT = 12

// Results header + sort + grid (wireframe screen 07 "results header" /
// "results grid" — 4-col). Text search uses the store product-list `q`
// param directly (Medusa's built-in search — MVP per phase-02 notes,
// Algolia/Meilisearch left for a later iteration).
export default async function SearchResults({
  query,
  sortBy,
  page,
  countryCode,
}: {
  query: string
  sortBy: SortOptions
  page: number
  countryCode: string
}) {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const {
    response: { products, count },
  } = await listProductsWithSort({
    page,
    queryParams: { limit: PRODUCT_LIMIT, q: query },
    sortBy,
    countryCode,
  })

  const totalPages = Math.ceil(count / PRODUCT_LIMIT)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-ink">
          Tìm thấy <span className="font-bold">{count} kết quả</span> cho &quot;
          <span className="font-bold">{query}</span>&quot;
        </span>
        <SortProductsClient sortBy={sortBy} />
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <p className="text-sm font-semibold text-ink">
            Không tìm thấy kết quả phù hợp
          </p>
          <p className="text-xs text-muted">
            Thử tìm với từ khoá khác hoặc xem tất cả sản phẩm.
          </p>
          <LocalizedClientLink href={ROUTES.store} className="btn-outline mt-2 h-10 px-6 text-xs">
            Xem tất cả sản phẩm
          </LocalizedClientLink>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-3 medium:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductPreview product={p} region={region} />
              </li>
            ))}
          </ul>
          {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
        </>
      )}
    </div>
  )
}
