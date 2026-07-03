import { listCategories } from "@lib/data/categories"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Category quick-nav (design_handoff screen 01): 6 round tiles. Each tile now
// shows a representative product image (pulled from the category) instead of a
// bare label — real imagery from existing catalogue data, no extra assets.
// Seed data may ship fewer than 6 categories, so remaining slots fall back to
// wireframe labels linking to the full catalogue.
const FALLBACK_LABELS = ["Phụ kiện", "Bộ sưu tập", "Công sở", "Dạo phố"]

type Tile = { key: string; label: string; href: string; image?: string }

const CategoryTiles = async () => {
  const categories = await listCategories({
    fields: "id,name,handle,products.thumbnail",
  })

  const topLevel = (categories || []).filter(
    (c: HttpTypes.StoreProductCategory) => !c.parent_category
  )

  const tiles: Tile[] = topLevel.slice(0, 6).map((c) => ({
    key: c.id,
    label: c.name,
    href: ROUTES.category(c.handle),
    image: c.products?.find((p) => p.thumbnail)?.thumbnail ?? undefined,
  }))

  for (const label of FALLBACK_LABELS) {
    if (tiles.length >= 6) break
    tiles.push({ key: `fallback-${label}`, label, href: ROUTES.store })
  }

  if (!tiles.length) {
    return null
  }

  return (
    <section className="py-6 small:py-12">
      {/* Mobile: horizontal chip strip (hi-fi screen 01) — active pill ink,
          rest surface. Desktop keeps the round-tile grid. */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-5 small:hidden">
        <LocalizedClientLink
          href={ROUTES.store}
          className="shrink-0 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white"
        >
          Tất cả
        </LocalizedClientLink>
        {tiles.map((tile) => (
          <LocalizedClientLink
            key={tile.key}
            href={tile.href}
            className="shrink-0 rounded-full bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
          >
            {tile.label}
          </LocalizedClientLink>
        ))}
      </div>

      <div className="content-container hidden small:grid small:grid-cols-6 small:gap-5">
        {tiles.map((tile) => (
          <LocalizedClientLink
            key={tile.key}
            href={tile.href}
            className="group flex flex-col items-center gap-2.5"
          >
            <div className="relative w-full aspect-square overflow-hidden rounded-full border border-line bg-surface transition-colors group-hover:border-ink">
              {tile.image ? (
                <>
                  <div className="absolute inset-0 img-skeleton" aria-hidden />
                  <Image
                    src={tile.image}
                    alt={tile.label}
                    fill
                    quality={70}
                    sizes="(max-width: 1024px) 33vw, 16vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                </>
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-faint">
                  {tile.label}
                </span>
              )}
            </div>
            <span className="text-xs font-medium text-muted text-center transition-colors group-hover:text-ink">
              {tile.label}
            </span>
          </LocalizedClientLink>
        ))}
      </div>
    </section>
  )
}

export default CategoryTiles
