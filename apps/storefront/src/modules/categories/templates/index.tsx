import { notFound } from "next/navigation"
import { Suspense } from "react"

import { HttpTypes } from "@medusajs/types"
import Breadcrumb, {
  type BreadcrumbItem,
} from "@modules/store/components/breadcrumb"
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

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  size,
  color,
  minPrice,
  maxPrice,
  cols,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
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

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Trang chủ", href: "/" },
    ...[...parents].reverse().map((p) => ({
      label: p.name,
      href: ROUTES.category(p.handle),
    })),
    { label: category.name },
  ]

  const siblingOrChildCategories: CategoryLink[] = (
    category.category_children?.length ? category.category_children : []
  ).map((c) => ({ id: c.id, name: c.name, href: ROUTES.category(c.handle) }))

  // BreadcrumbList structured data — mirrors the visible breadcrumb, with
  // absolute URLs (last crumb links to the current category).
  const base = getBaseURL()
  const jsonLdBreadcrumb = breadcrumbJsonLd(
    breadcrumbItems.map((item) => ({
      name: item.label,
      url: `${base}/${countryCode}${
        item.href ?? ROUTES.category(category.handle)
      }`.replace(/\/$/, ""),
    }))
  )

  return (
    <div className="content-container py-6" data-testid="category-container">
      <JsonLd data={jsonLdBreadcrumb} />
      <div className="mb-4">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="mb-6 flex h-[120px] flex-col items-start justify-center gap-1 rounded-[12px] bg-surface px-6">
        <h1
          className="font-display text-2xl font-extrabold tracking-tight text-ink"
          data-testid="category-page-title"
        >
          {category.name}
        </h1>
        {category.description && (
          <p className="max-w-xl text-xs text-muted">{category.description}</p>
        )}
      </div>

      <Suspense
        fallback={
          <SkeletonProductGrid
            numberOfProducts={category.products?.length ?? 8}
          />
        }
      >
        <PaginatedProducts
          sortBy={sort}
          page={pageNumber}
          categoryId={category.id}
          countryCode={countryCode}
          sizes={sizes}
          colors={colors}
          minPrice={min}
          maxPrice={max}
          cols={gridCols}
          categories={siblingOrChildCategories}
          activeCategoryHref={ROUTES.category(category.handle)}
        />
      </Suspense>
    </div>
  )
}
