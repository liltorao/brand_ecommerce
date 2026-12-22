import { listCategories } from "@lib/data/categories"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// "Mua theo danh mục": an edge-to-edge grid of square image tiles (2 columns
// on mobile, 3–4 on desktop) with the category name set in the display serif
// over the photo. Only real top-level categories that have a picture are
// shown — a category with neither a cover nor a product has nothing to sell.
// The gender categories Nam/Nữ (handles men/women) are excluded here because
// they already appear in the header nav and the Nam/Nữ banners below.
const HIDDEN_HANDLES = new Set(["men", "women"])
const MAX_TILES = 8

type Tile = { key: string; label: string; href: string; image: string }

// Desktop column count chosen so the last row is full whenever possible.
const DESKTOP_COLS: Record<number, string> = {
  1: "small:grid-cols-1",
  2: "small:grid-cols-2",
  3: "small:grid-cols-3",
  4: "small:grid-cols-4",
}

const CategoryTiles = async () => {
  const categories = await listCategories({
    fields: "id,name,handle,metadata,products.thumbnail",
  })

  const topLevel = (categories || []).filter(
    (c: HttpTypes.StoreProductCategory) =>
      !c.parent_category && !HIDDEN_HANDLES.has(c.handle)
  )

  // Prefer the admin-set cover image (metadata.thumbnail, managed from the
  // category detail widget) and fall back to a representative product photo.
  const coverOf = (c: HttpTypes.StoreProductCategory): string | undefined => {
    const custom = (c.metadata as Record<string, unknown> | null)?.thumbnail
    if (typeof custom === "string" && custom.length > 0) {
      return custom
    }
    return c.products?.find((p) => p.thumbnail)?.thumbnail ?? undefined
  }

  const tiles: Tile[] = topLevel
    .map((c) => ({
      key: c.id,
      label: c.name,
      href: ROUTES.category(c.handle),
      image: coverOf(c),
    }))
    .filter((t): t is Tile => !!t.image)
    .slice(0, MAX_TILES)

  const cols =
    DESKTOP_COLS[tiles.length] ??
    (tiles.length % 3 === 0 ? DESKTOP_COLS[3] : DESKTOP_COLS[4])

  if (!tiles.length) {
    return null
  }

  return (
    <section className="pb-10 small:pb-14">
      <h2 className="section-label px-6">Mua theo danh mục</h2>
      <div className={`mt-6 grid grid-cols-2 gap-1 small:mt-8 small:gap-2 ${cols}`}>
        {tiles.map((tile, i) => (
          <LocalizedClientLink
            key={tile.key}
            href={tile.href}
            className={`group relative block overflow-hidden bg-ink small:col-span-1 small:aspect-[4/3] ${
              // Mobile is a 2-column grid: with an odd count the first tile
              // goes full width so no cell is left empty.
              i === 0 && tiles.length % 2 === 1
                ? "col-span-2 aspect-[2/1]"
                : "aspect-square"
            }`}
          >
            <Image
              src={tile.image}
              alt=""
              fill
              quality={70}
              sizes="(max-width: 1024px) 50vw, 33vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
            <span className="absolute inset-x-3 bottom-5 text-center font-display text-2xl uppercase leading-tight text-white small:bottom-8 small:text-[32px]">
              {tile.label}
            </span>
          </LocalizedClientLink>
        ))}
      </div>
    </section>
  )
}

export default CategoryTiles
