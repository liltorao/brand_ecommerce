import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// "Shop by Collections" (design_handoff screen 01 storytelling block). Lists the
// store's product collections as image tiles. Collection cover images live in
// `metadata.thumbnail` (see seed-collections-vn.ts) since Medusa collections have
// no native image field; tiles without one fall back to an ink label panel.
const collectionThumb = (metadata: Record<string, unknown> | null): string | null => {
  const t = metadata?.thumbnail
  return typeof t === "string" && t.length > 0 ? t : null
}

const CollectionsShowcase = async () => {
  const { collections } = await listCollections({ limit: "4" })

  if (!collections?.length) {
    return null
  }

  return (
    <section className="content-container py-10 small:py-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
            Bộ sưu tập
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink small:text-3xl">
            Khám phá theo chủ đề
          </h2>
        </div>
        <LocalizedClientLink
          href="/collections"
          className="hidden shrink-0 text-xs font-semibold uppercase tracking-wide text-ink underline-offset-4 hover:text-accent hover:underline small:inline"
        >
          Xem tất cả →
        </LocalizedClientLink>
      </div>

      <div className="grid grid-cols-2 gap-3 small:grid-cols-4 small:gap-4">
        {collections.map((collection) => {
          const thumb = collectionThumb(collection.metadata ?? null)
          return (
            <LocalizedClientLink
              key={collection.id}
              href={`/collections/${collection.handle}`}
              className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[12px] bg-ink p-4"
            >
              {thumb && (
                <Image
                  src={thumb}
                  alt={collection.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="relative">
                <h3 className="font-display text-lg font-extrabold leading-tight tracking-tight text-white small:text-xl">
                  {collection.title}
                </h3>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85 transition-all group-hover:gap-2">
                  Xem ngay →
                </span>
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>

      <LocalizedClientLink
        href="/collections"
        className="mt-5 block text-center text-xs font-semibold uppercase tracking-wide text-ink underline-offset-4 hover:text-accent small:hidden"
      >
        Xem tất cả bộ sưu tập →
      </LocalizedClientLink>
    </section>
  )
}

export default CollectionsShowcase
