import {
  type CollectionCampaign,
  formatSeason,
} from "@lib/util/collection-campaign"
import Image from "next/image"

import CampaignVideo from "./campaign-video"

// Full-bleed opening of a campaign-style collection page: wide photo (with an
// optional muted video loop over it), a label, the collection title, the lead
// paragraph and a jump link to the products. Shown when the collection has a
// `hero_image`.
const CampaignHero = ({
  title,
  campaign,
  productsAnchor,
}: {
  title: string
  campaign: CollectionCampaign & { heroImage: string }
  productsAnchor: string
}) => {
  const season = formatSeason(campaign.seasonStart, campaign.seasonEnd)
  const lead = campaign.intro ?? campaign.description

  return (
    <section className="relative flex min-h-[460px] items-end overflow-hidden bg-ink h-[72vh] max-h-[760px]">
      <Image
        src={campaign.heroImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      {campaign.heroVideo && (
        <CampaignVideo src={campaign.heroVideo} poster={campaign.heroImage} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/10" />

      <div className="content-container relative w-full pb-10 small:pb-16">
        <div className="max-w-2xl">
          {(campaign.eyebrow || season) && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/85">
              {campaign.eyebrow && <span>{campaign.eyebrow}</span>}
              {campaign.eyebrow && season && (
                <span aria-hidden="true" className="h-px w-6 bg-white/50" />
              )}
              {season && <span className="tracking-[0.15em]">{season}</span>}
            </p>
          )}
          <h1 className="mt-3 font-display text-5xl font-normal uppercase leading-[0.95] text-white small:text-7xl">
            {title}
          </h1>
          {lead && (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 small:text-base">
              {lead}
            </p>
          )}
          <a
            href={`#${productsAnchor}`}
            className="btn-underline mt-6 text-white"
          >
            Xem sản phẩm
          </a>
        </div>
      </div>
    </section>
  )
}

export default CampaignHero
