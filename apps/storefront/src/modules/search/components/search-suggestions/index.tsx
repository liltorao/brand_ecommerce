import { listCategories } from "@lib/data/categories"
import { listProductsWithSort } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

// Empty-state panel (wireframe screen 07 "gợi ý tức thời"): popular search
// chips sourced from real top-level categories, and a few suggested products
// (latest arrivals). Rendered whenever the search page has no `q` yet.
export default async function SearchSuggestions({
  countryCode,
}: {
  countryCode: string
}) {
  const [categories, region] = await Promise.all([
    listCategories(),
    getRegion(countryCode),
  ])

  const popularSearches = (categories || [])
    .filter((c) => !c.parent_category)
    .slice(0, 6)

  if (!region) {
    return null
  }

  const {
    response: { products: suggestedProducts },
  } = await listProductsWithSort({
    page: 1,
    queryParams: { limit: 4 },
    sortBy: "created_at",
    countryCode,
  })

  return (
    <div className="flex flex-col gap-8 rounded-[12px] bg-surface p-6">
      {popularSearches.length > 0 && (
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-bold tracking-wide text-muted">
            TÌM KIẾM PHỔ BIẾN
          </span>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((c) => (
              <LocalizedClientLink
                key={c.id}
                href={`/search?q=${encodeURIComponent(c.name)}`}
                className="rounded-full border border-line-strong bg-paper px-4 py-2 text-xs text-ink hover:border-ink transition-colors"
              >
                {c.name}
              </LocalizedClientLink>
            ))}
          </div>
        </div>
      )}

      {suggestedProducts.length > 0 && (
        <div className="flex flex-col gap-3">
          <span className="text-[11px] font-bold tracking-wide text-muted">
            SẢN PHẨM GỢI Ý
          </span>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 small:grid-cols-4">
            {suggestedProducts.map((p) => (
              <li key={p.id}>
                <ProductPreview product={p} region={region} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
