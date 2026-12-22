import { Metadata } from "next"

import { listCollections } from "@lib/data/collections"
import { readCampaign } from "@lib/util/collection-campaign"
import CollectionTile from "@modules/collections/components/collection-tile"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const title = "Bộ sưu tập | Puzzles"
  const description =
    "Khám phá các bộ sưu tập thời trang Puzzles — từ tủ đồ cơ bản tới thiết kế theo mùa."
  return {
    title,
    description,
    alternates: { canonical: `/${countryCode}/collections` },
    openGraph: { title, description, type: "website" },
  }
}

export default async function CollectionsIndexPage() {
  const { collections: all } = await listCollections()

  // Collections whose season is running come first; the rest keep the
  // store's own order.
  const collections = (all || [])
    .map((collection) => ({
      collection,
      inSeason: readCampaign(collection.metadata).inSeason,
    }))
    .sort((a, b) => Number(b.inSeason) - Number(a.inSeason))
    .map(({ collection }) => collection)

  return (
    <div className="content-container py-8 small:py-12">
      <div className="mb-8 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          Puzzles
        </p>
        <h1 className="mt-2 font-display text-3xl font-normal tracking-tight text-ink small:text-4xl">
          Bộ sưu tập
        </h1>
        <p className="mt-3 text-sm text-muted">
          Chọn bộ sưu tập phù hợp với phong cách của bạn — từ tủ đồ cơ bản tới
          thiết kế theo mùa.
        </p>
      </div>

      {!collections.length ? (
        <p className="text-sm text-muted">Chưa có bộ sưu tập nào.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 small:grid-cols-2 large:grid-cols-3">
          {collections.map((collection) => (
            <CollectionTile key={collection.id} collection={collection} />
          ))}
        </div>
      )}
    </div>
  )
}
