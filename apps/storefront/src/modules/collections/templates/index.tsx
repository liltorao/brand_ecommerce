import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import { HttpTypes } from "@medusajs/types"
import Breadcrumb from "@modules/store/components/breadcrumb"
import { type CategoryLink } from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { type GridCols } from "@modules/store/components/toolbar"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import {
  parseListParam,
  parseNumberParam,
} from "@modules/store/utils/search-params"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { getBaseURL } from "@lib/util/env"
import { ROUTES } from "@lib/routes"
import { breadcrumbJsonLd } from "@lib/util/structured-data"
import JsonLd from "@modules/common/components/json-ld"

export default async function CollectionTemplate({
  sortBy,
  collection,
  page,
  size,
  color,
  minPrice,
  maxPrice,
  cols,
  countryCode,
}: {
  sortBy?: SortOptions
  collection: HttpTypes.StoreCollection
  page?: string
  size?: string
  color?: string
  minPrice?: string
  maxPrice?: string
  cols?: string
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const sizes = parseListParam(size)
  const colors = parseListParam(color)
  const min = parseNumberParam(minPrice)
  const max = parseNumberParam(maxPrice)
  const gridCols: GridCols = cols === "4" ? 4 : 3

  const allCategories = await listCategories()
  const categories: CategoryLink[] = (allCategories || [])
    .filter((c) => !c.parent_category)
    .map((c) => ({ id: c.id, name: c.name, href: ROUTES.category(c.handle) }))

  const base = getBaseURL()
  const jsonLdBreadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: `${base}/${countryCode}` },
    {
      name: collection.title,
      url: `${base}/${countryCode}/collections/${collection.handle}`,
    },
  ])

  return (
    <div className="content-container py-6">
      <JsonLd data={jsonLdBreadcrumb} />
      <div className="mb-4">
        <Breadcrumb
          items={[
            { label: "Trang chủ", href: "/" },
            { label: collection.title },
          ]}
        />
      </div>

      <div className="mb-6 flex h-[120px] flex-col items-start justify-center gap-1 rounded-[12px] bg-surface px-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
          {collection.title}
        </h1>
      </div>

      <Suspense
        fallback={
          <SkeletonProductGrid numberOfProducts={collection.products?.length} />
        }
      >
        <PaginatedProducts
          sortBy={sort}
          page={pageNumber}
          collectionId={collection.id}
          countryCode={countryCode}
          sizes={sizes}
          colors={colors}
          minPrice={min}
          maxPrice={max}
          cols={gridCols}
          categories={categories}
        />
      </Suspense>
    </div>
  )
}
