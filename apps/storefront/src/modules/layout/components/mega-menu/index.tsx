import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Desktop mega-menu panel for the "Cửa hàng" header entry: text columns on the
// left (product-type categories, collections) and up to four image tiles on
// the right (Nam, Nữ, then the first collections that have a cover).
//
// Covers follow the store-wide convention: `metadata.thumbnail` on the
// category/collection, set from the admin "Tuỳ chỉnh ảnh" page. The gender
// tiles fall back to the bundled photos so the panel never shows a blank tile.
const GENDER_TILES = [
  { handle: "men", label: "Nam", href: ROUTES.menCategory, fallback: "/hero/gender-men.jpg" },
  { handle: "women", label: "Nữ", href: ROUTES.womenCategory, fallback: "/hero/gender-women.jpg" },
]
const GENDER_HANDLES = new Set(GENDER_TILES.map((g) => g.handle))
const MAX_TILES = 4

const thumbOf = (metadata: unknown): string | undefined => {
  const t = (metadata as Record<string, unknown> | null | undefined)?.thumbnail
  return typeof t === "string" && t.length > 0 ? t : undefined
}

const columnTitle = "mb-5 text-[12px] font-medium uppercase tracking-[0.14em] text-ink"
const columnLink = "text-[13px] text-muted transition-colors hover:text-ink"

const MegaMenu = async () => {
  const [categories, { collections }] = await Promise.all([
    listCategories({
      fields: "id,name,handle,metadata,parent_category.id,products.id",
    }).catch(() => [] as HttpTypes.StoreProductCategory[]),
    listCollections({ limit: "8" }).catch(() => ({
      collections: [] as HttpTypes.StoreCollection[],
      count: 0,
    })),
  ])

  // Empty categories are left out: a menu entry that opens a blank listing
  // is a dead end.
  const typeCategories = (categories || []).filter(
    (c) =>
      !c.parent_category &&
      !GENDER_HANDLES.has(c.handle) &&
      (c.products?.length ?? 0) > 0
  )

  const tiles = [
    ...GENDER_TILES.map((g) => ({
      key: g.handle,
      label: g.label,
      href: g.href,
      image:
        thumbOf((categories || []).find((c) => c.handle === g.handle)?.metadata) ??
        g.fallback,
    })),
    ...(collections || [])
      .map((c) => ({
        key: c.id,
        label: c.title,
        href: ROUTES.collection(c.handle),
        image: thumbOf(c.metadata),
      }))
      .filter((t): t is typeof t & { image: string } => !!t.image),
  ].slice(0, MAX_TILES)

  return (
    <div className="content-container grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,3.6fr)] gap-10 py-10">
      <div>
        <p className={columnTitle}>Mua theo danh mục</p>
        <ul className="flex flex-col gap-3">
          {typeCategories.map((c) => (
            <li key={c.id}>
              <LocalizedClientLink href={ROUTES.category(c.handle)} className={columnLink}>
                {c.name}
              </LocalizedClientLink>
            </li>
          ))}
          <li>
            <LocalizedClientLink
              href={ROUTES.store}
              className="text-[13px] text-ink underline underline-offset-4"
            >
              Tất cả sản phẩm
            </LocalizedClientLink>
          </li>
        </ul>
      </div>

      <div>
        <p className={columnTitle}>Bộ sưu tập</p>
        <ul className="flex flex-col gap-3">
          {(collections || []).map((c) => (
            <li key={c.id}>
              <LocalizedClientLink href={ROUTES.collection(c.handle)} className={columnLink}>
                {c.title}
              </LocalizedClientLink>
            </li>
          ))}
          <li>
            <LocalizedClientLink
              href={ROUTES.offers}
              className="text-[13px] text-accent underline underline-offset-4"
            >
              Ưu đãi
            </LocalizedClientLink>
          </li>
        </ul>
      </div>

      {/* One row of portrait tiles: the covers are 2:3 photos, so a portrait
          box keeps the whole figure instead of cropping to a torso. */}
      <div className="grid grid-cols-4 gap-2">
        {tiles.map((tile) => (
          <LocalizedClientLink
            key={tile.key}
            href={tile.href}
            className="group/tile relative block aspect-[2/3] overflow-hidden bg-ink"
          >
            <Image
              src={tile.image}
              alt=""
              fill
              quality={70}
              sizes="(max-width: 1440px) 17vw, 240px"
              className="object-cover object-center transition-transform duration-500 ease-out group-hover/tile:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
            <span className="absolute inset-x-0 bottom-4 text-center text-[13px] uppercase tracking-[0.14em] text-white underline underline-offset-4">
              {tile.label}
            </span>
          </LocalizedClientLink>
        ))}
      </div>
    </div>
  )
}

export default MegaMenu
