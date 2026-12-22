import { listCollections } from "@lib/data/collections"
import { formatSeason, readCampaign } from "@lib/util/collection-campaign"
import BackgroundVideo from "@modules/common/components/background-video"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// "Theo mùa": collections whose season is running today (season_start /
// season_end in the collection metadata, set in admin → "Tuỳ chỉnh ảnh" → Bộ
// sưu tập), as wide photo panels under the hero. Renders nothing when no
// season is running, so the home page needs no change between seasons.
const MAX_PANELS = 2

const SeasonalSpotlight = async () => {
  const { collections } = await listCollections().catch(() => ({
    collections: [],
  }))

  const inSeason = (collections || [])
    .map((collection) => ({
      collection,
      campaign: readCampaign(collection.metadata),
    }))
    .filter(({ campaign }) => campaign.inSeason)
    // The season that ends first comes first.
    .sort((a, b) =>
      (a.campaign.seasonEnd ?? "9999").localeCompare(
        b.campaign.seasonEnd ?? "9999"
      )
    )
    .slice(0, MAX_PANELS)

  if (!inSeason.length) {
    return null
  }

  return (
    <section className="py-10 small:py-14">
      <h2 className="section-label">Theo mùa</h2>

      <div
        className={`mt-6 grid grid-cols-1 gap-1 small:mt-8 small:gap-2 ${
          inSeason.length > 1 ? "small:grid-cols-2" : ""
        }`}
      >
        {inSeason.map(({ collection, campaign }) => {
          const image = campaign.heroImage ?? campaign.thumbnail
          const season = formatSeason(campaign.seasonStart, campaign.seasonEnd)
          return (
            <LocalizedClientLink
              key={collection.id}
              href={`/collections/${collection.handle}`}
              className={`group relative flex flex-col justify-end overflow-hidden bg-ink p-6 small:p-10 aspect-[4/5] ${
                inSeason.length > 1 ? "small:aspect-[4/3]" : "small:aspect-[21/9]"
              }`}
            >
              {image && (
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes={
                    inSeason.length > 1
                      ? "(max-width: 1024px) 100vw, 50vw"
                      : "100vw"
                  }
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              {campaign.heroVideo && <BackgroundVideo src={campaign.heroVideo} />}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
              <div className="relative max-w-md">
                {(campaign.eyebrow || season) && (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/85">
                    {[campaign.eyebrow, season].filter(Boolean).join(" · ")}
                  </p>
                )}
                <h3 className="mt-2 font-display text-4xl uppercase leading-none text-white small:text-5xl">
                  {collection.title}
                </h3>
                {campaign.description && (
                  <p className="mt-3 text-sm text-white/85">
                    {campaign.description}
                  </p>
                )}
                <span className="btn-underline mt-5 text-white">
                  Xem bộ sưu tập
                </span>
              </div>
            </LocalizedClientLink>
          )
        })}
      </div>
    </section>
  )
}

export default SeasonalSpotlight
