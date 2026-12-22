import { listCategories } from "@lib/data/categories"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Full-bleed split banner: Nam on one half, Nữ on the other, no gutter.
// The cover image prefers the admin-uploaded category cover (Nam=men /
// Nữ=women → metadata.thumbnail, set from the admin "Tuỳ chỉnh ảnh" page),
// falling back to the bundled royalty-free Unsplash photo (public/hero/ — see
// CREDITS.txt). An ink scrim keeps the display type legible over the image.
const PANELS = [
  {
    key: "nam",
    label: "Nam",
    description: "Áo, quần, phụ kiện dành cho phái mạnh",
    href: ROUTES.menCategory,
    handle: "men",
    fallback: "/hero/gender-men.jpg",
  },
  {
    key: "nu",
    label: "Nữ",
    description: "Thiết kế tối giản, tôn dáng cho phái đẹp",
    href: ROUTES.womenCategory,
    handle: "women",
    fallback: "/hero/gender-women.jpg",
  },
]

const GenderBanners = async () => {
  const categories = await listCategories({
    fields: "id,handle,metadata",
    limit: 100,
  })

  const coverFor = (handle: string): string | undefined => {
    const cat = (categories || []).find(
      (c: HttpTypes.StoreProductCategory) => c.handle === handle
    )
    const custom = (cat?.metadata as Record<string, unknown> | null)?.thumbnail
    return typeof custom === "string" && custom.length > 0 ? custom : undefined
  }

  const panels = PANELS.map((p) => ({
    ...p,
    image: coverFor(p.handle) ?? p.fallback,
  }))

  return (
    <section className="grid grid-cols-1 gap-1 small:grid-cols-2 small:gap-2">
      {panels.map((panel) => (
        <LocalizedClientLink
          key={panel.key}
          href={panel.href}
          className="group relative flex aspect-[4/5] flex-col items-center justify-end overflow-hidden bg-ink px-6 pb-10 text-center small:aspect-[4/5] small:max-h-[820px] small:w-full small:pb-14"
        >
          <Image
            src={panel.image}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-[center_25%] transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
          <div className="relative">
            <p className="text-[12px] uppercase tracking-[0.3em] text-white/85">
              Bộ sưu tập
            </p>
            <h2 className="mt-2 font-display text-5xl uppercase leading-none text-white small:text-7xl">
              {panel.label}
            </h2>
            <p className="mt-3 text-sm text-white/80">{panel.description}</p>
            <span className="btn-underline mt-5 text-white">Mua ngay</span>
          </div>
        </LocalizedClientLink>
      ))}
    </section>
  )
}

export default GenderBanners
