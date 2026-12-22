import { readCampaign } from "@lib/util/collection-campaign"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Tall image tile linking to a collection: cover photo, title, one-line
// description and, while the collection's season is running, an "in season"
// label. Used on /collections and under each collection page.
const CollectionTile = ({
  collection,
  sizes = "(max-width: 1024px) 100vw, 33vw",
}: {
  collection: HttpTypes.StoreCollection
  sizes?: string
}) => {
  const campaign = readCampaign(collection.metadata)

  return (
    <LocalizedClientLink
      href={`/collections/${collection.handle}`}
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-none bg-ink p-6"
    >
      {campaign.thumbnail && (
        <Image
          src={campaign.thumbnail}
          alt={collection.title}
          fill
          sizes={sizes}
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
      {campaign.inSeason && (
        <span className="absolute left-4 top-4 bg-paper px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink">
          Đang diễn ra
        </span>
      )}
      <div className="relative">
        <h2 className="font-display text-2xl font-normal tracking-tight text-white">
          {collection.title}
        </h2>
        {campaign.description && (
          <p className="mt-2 max-w-xs text-sm text-white/80">
            {campaign.description}
          </p>
        )}
        <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all group-hover:gap-3">
          Xem bộ sưu tập →
        </span>
      </div>
    </LocalizedClientLink>
  )
}

export default CollectionTile
