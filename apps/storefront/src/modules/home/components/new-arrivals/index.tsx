import { listProducts } from "@lib/data/products"
import { ROUTES } from "@lib/routes"
import { hasPrice } from "@lib/util/product"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import FilterTabs from "./filter-tabs"

// "Sản phẩm mới" section: centred section label, filter tabs (Tất cả/Áo/
// Quần/Sơ mi), 4-col product grid, "Xem tất cả" outline CTA. Tabs need client interactivity but ProductPreview is an
// async server component, so each tab's grid is rendered here on the server
// and handed to the client FilterTabs as pre-rendered content (RSC
// composition) instead of re-fetching/re-rendering on the client.
const TABS: { key: string; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "ao", label: "Áo" },
  { key: "quan", label: "Quần" },
  { key: "so-mi", label: "Sơ mi" },
]

// Map the wireframe's VN tab labels onto real category names — covers both the
// VN fashion catalogue (Áo thun/Hoodie/Sơ mi) and the English demo seed
// (Shirts/Sweatshirts/Merch/Pants) so the filter reflects live data.
const matchesTab = (
  product: HttpTypes.StoreProduct,
  tabKey: string
): boolean => {
  if (tabKey === "all") return true

  const categoryNames = (product.categories || []).map((c) =>
    c.name.toLowerCase()
  )
  const has = (...needles: string[]) =>
    categoryNames.some((n) => needles.some((needle) => n.includes(needle)))

  if (tabKey === "so-mi") return has("sơ mi", "shirts")
  if (tabKey === "quan") return has("quần", "pants", "shorts")
  if (tabKey === "ao") return has("áo", "hoodie", "sweatshirt", "merch")

  return false
}

const NewArrivals = async ({ region }: { region: HttpTypes.StoreRegion }) => {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      limit: 24,
      order: "-created_at",
      fields:
        "*images,*variants.calculated_price,+variants.inventory_quantity,+variants.options.value,+variants.options.option.title,+metadata,+tags,*categories,+created_at",
    },
  })

  if (!products?.length) {
    return null
  }

  // Prefer priced (purchasable-in-region) products; fall back to all only if
  // none are priced, so the section never renders empty.
  const priced = products.filter(hasPrice)
  const featurable = priced.length ? priced : products

  const panels = TABS.map((tab) => {
    const filtered = featurable.filter((p) => matchesTab(p, tab.key))
    const items = (filtered.length ? filtered : featurable).slice(0, 8)

    return {
      key: tab.key,
      label: tab.label,
      content: (
        <ul className="grid grid-cols-2 small:grid-cols-3 large:grid-cols-4 gap-x-2 gap-y-8 small:gap-x-3 small:gap-y-10">
          {items.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} isFeatured />
            </li>
          ))}
        </ul>
      ),
    }
  })

  return (
    <section className="px-2 py-10 small:px-3 small:py-16">
      <h2 className="section-label mb-5">Sản phẩm mới</h2>

      <FilterTabs panels={panels} />

      <div className="flex justify-center mt-10">
        <LocalizedClientLink href={ROUTES.store} className="btn-outline">
          Xem tất cả
        </LocalizedClientLink>
      </div>
    </section>
  )
}

export default NewArrivals
