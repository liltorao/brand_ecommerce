import { listCollections } from "@lib/data/collections"
import { readCampaign } from "@lib/util/collection-campaign"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// "Bộ sưu tập": the store's product collections as tall, square-cornered image
// tiles with the title in the display serif. Collection cover images live in
// `metadata.thumbnail` (see seed-collections-vn.ts) since Medusa collections have
// no native image field; tiles without one fall back to an ink label panel.
const collectionThumb = (metadata: Record<string, unknown> | null): string | null => {
  const t = metadata?.thumbnail
  return typeof t === "string" && t.length > 0 ? t : null
}

const CollectionsShowcase = async () => {
  const { collections: all } = await listCollections()

  // Collections in season already have their own "Theo mùa" block higher on
  // the page, so this row shows the year-round ones.
  const collections = (all || [])
    .filter((collection) => !readCampaign(collection.metadata).inSeason)
    .slice(0, 4)

  if (!collections.length) {
    return null
  }

  return (
    <section className="py-10 small:py-14">
      <h2 className="section-label">Bộ sưu tập</h2>

      <div className="mt-6 grid grid-cols-2 gap-1 small:mt-8 small:grid-cols-4 small:gap-2">
        {collections.map((collection) => {
          const thumb = collectionThumb(collection.metadata ?? null)
          return (
            <LocalizedClientLink
              key={collection.id}
              href={`/collections/${collection.handle}`}
              className="group relative flex aspect-[2/3] flex-col items-center justify-end overflow-hidden bg-ink px-3 pb-6 text-center small:pb-9"
            >
              {thumb && (
                <Image
                  src={thumb}
                  alt={collection.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
              <div className="relative">
                <h3 className="font-display text-xl uppercase leading-tight text-white small:text-[28px]">
                  {collection.title}
                </h3>
                <span className="btn-underline mt-3 text-[12px] text-white">
                  Xem ngay
                </span>
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>

      <div className="mt-8 text-center">
        <LocalizedClientLink href="/collections" className="btn-underline text-ink">
          Xem tất cả bộ sưu tập
        </LocalizedClientLink>
      </div>
    </section>
  )
}

export default CollectionsShowcase
