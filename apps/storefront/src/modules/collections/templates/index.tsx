import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { readCampaign } from "@lib/util/collection-campaign"
import { HttpTypes } from "@medusajs/types"
import CampaignHero from "@modules/collections/components/campaign-hero"
import CollectionStory from "@modules/collections/components/collection-story"
import CollectionTile from "@modules/collections/components/collection-tile"
import GenderTabs, {
  type GenderTab,
} from "@modules/collections/components/gender-tabs"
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

const PRODUCTS_ANCHOR = "san-pham"

// The gender categories (handles are stable route slugs, see CLAUDE.md §2).
const GENDERS = [
  { key: "men", label: "Nam" },
  { key: "women", label: "Nữ" },
]

export default async function CollectionTemplate({
  sortBy,
  collection,
  page,
  size,
  color,
  minPrice,
  maxPrice,
  cols,
  gender,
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
  gender?: string
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const sizes = parseListParam(size)
  const colors = parseListParam(color)
  const min = parseNumberParam(minPrice)
  const max = parseNumberParam(maxPrice)
  const gridCols: GridCols = cols === "4" ? 4 : 3

  const campaign = readCampaign(collection.metadata)

  const [allCategories, { collections: allCollections }] = await Promise.all([
    listCategories(),
    listCollections(),
  ])
  const categories: CategoryLink[] = (allCategories || [])
    .filter((c) => !c.parent_category)
    .map((c) => ({ id: c.id, name: c.name, href: ROUTES.category(c.handle) }))

  // Nam / Nữ tabs: offered only when the collection has products on both
  // sides, so a tab never opens an empty list. The store API does the
  // filtering (collection + category), one cheap count request per gender.
  const genderCounts = await Promise.all(
    GENDERS.map(async (g) => {
      const category = (allCategories || []).find((c) => c.handle === g.key)
      if (!category) {
        return { ...g, categoryId: undefined, count: 0 }
      }
      const { response } = await listProducts({
        countryCode,
        queryParams: {
          collection_id: [collection.id],
          category_id: [category.id],
          limit: 1,
          fields: "id",
        },
      }).catch(() => ({ response: { products: [], count: 0 } }))
      return { ...g, categoryId: category.id, count: response.count }
    })
  )
  const showGenderTabs = genderCounts.every((g) => g.count > 0)
  const activeGender = showGenderTabs
    ? genderCounts.find((g) => g.key === gender)
    : undefined
  const collectionPath = `/collections/${collection.handle}`
  const genderTabs: GenderTab[] = [
    { key: "all", label: "Tất cả", href: `${collectionPath}#${PRODUCTS_ANCHOR}` },
    ...genderCounts.map((g) => ({
      key: g.key,
      label: g.label,
      href: `${collectionPath}?gender=${g.key}#${PRODUCTS_ANCHOR}`,
    })),
  ]

  // Up to three other collections, in-season ones first.
  const otherCollections = (allCollections || [])
    .filter((c) => c.id !== collection.id)
    .map((c) => ({ c, inSeason: readCampaign(c.metadata).inSeason }))
    .sort((a, b) => Number(b.inSeason) - Number(a.inSeason))
    .slice(0, 3)
    .map(({ c }) => c)

  const base = getBaseURL()
  const jsonLdBreadcrumb = breadcrumbJsonLd([
    { name: "Trang chủ", url: `${base}/${countryCode}` },
    { name: "Bộ sưu tập", url: `${base}/${countryCode}/collections` },
    {
      name: collection.title,
      url: `${base}/${countryCode}/collections/${collection.handle}`,
    },
  ])

  const heroImage = campaign.heroImage

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb} />
      {heroImage && (
        <CampaignHero
          title={collection.title}
          campaign={{ ...campaign, heroImage }}
          productsAnchor={PRODUCTS_ANCHOR}
        />
      )}

      <div className="content-container py-6">
        <div className="mb-4">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Bộ sưu tập", href: "/collections" },
              { label: collection.title },
            ]}
          />
        </div>

        {/* Collections without a hero photo keep the compact title block. */}
        {!heroImage && (
          <div className="mb-6 flex min-h-[120px] flex-col items-start justify-center gap-2 rounded-none bg-surface px-6 py-6">
            {campaign.eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">
                {campaign.eyebrow}
              </p>
            )}
            <h1 className="font-display text-2xl font-normal tracking-tight text-ink">
              {collection.title}
            </h1>
            {(campaign.intro ?? campaign.description) && (
              <p className="max-w-2xl text-sm text-muted">
                {campaign.intro ?? campaign.description}
              </p>
            )}
          </div>
        )}

        <div id={PRODUCTS_ANCHOR} className="scroll-mt-24">
          {showGenderTabs && (
            <GenderTabs tabs={genderTabs} active={activeGender?.key ?? "all"} />
          )}

          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={collection.products?.length}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              collectionId={collection.id}
              categoryId={activeGender?.categoryId}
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

        {campaign.story && <CollectionStory story={campaign.story} />}

        {otherCollections.length > 0 && (
          <section className="mt-14 small:mt-20">
            <h2 className="section-label">Bộ sưu tập khác</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 small:grid-cols-3">
              {otherCollections.map((c) => (
                <CollectionTile key={c.id} collection={c} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
