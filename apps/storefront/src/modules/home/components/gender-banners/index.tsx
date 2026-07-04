import { listCategories } from "@lib/data/categories"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Split feature banners (design_handoff screen 01): "Bộ sưu tập NAM" / "NỮ".
// The cover image prefers the admin-uploaded category cover (Nam=men /
// Nữ=women → metadata.thumbnail, set from the "Danh mục + Ảnh" admin page),
// falling back to the bundled royalty-free Unsplash photo (public/hero/ — see
// CREDITS.txt). An ink scrim keeps the display type legible over the image.
const PANELS = [
  {
    key: "nam",
    label: "Bộ sưu tập NAM",
    description: "Áo, quần, phụ kiện dành cho phái mạnh.",
    href: ROUTES.menCategory,
    handle: "men",
    fallback: "/hero/men-2.jpg",
  },
  {
    key: "nu",
    label: "Bộ sưu tập NỮ",
    description: "Thiết kế tối giản, tôn dáng cho phái đẹp.",
    href: ROUTES.womenCategory,
    handle: "women",
    fallback: "/hero/women-3.jpg",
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
    <section className="content-container pb-8 small:pb-12">
      <div className="grid grid-cols-1 gap-4 small:grid-cols-2">
        {panels.map((panel) => (
          <LocalizedClientLink
            key={panel.key}
            href={panel.href}
            className="group relative flex h-64 small:h-96 flex-col justify-end overflow-hidden rounded-[12px] p-6 small:p-8"
          >
            <Image
              src={panel.image}
              alt={panel.label}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[center_25%] transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
            <div className="relative">
              <h3 className="font-display text-2xl small:text-3xl font-extrabold tracking-tight text-white">
                {panel.label}
              </h3>
              <p className="mt-2 text-sm text-white/80">{panel.description}</p>
              <span className="mt-4 inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all group-hover:gap-3">
                Mua ngay →
              </span>
            </div>
          </LocalizedClientLink>
        ))}
      </div>
    </section>
  )
}

export default GenderBanners
