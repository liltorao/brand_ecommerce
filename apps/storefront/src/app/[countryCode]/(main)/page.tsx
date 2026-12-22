import { Metadata } from "next"

import { getRegion } from "@lib/data/regions"
import { organizationJsonLd, websiteJsonLd } from "@lib/util/structured-data"
import JsonLd from "@modules/common/components/json-ld"
import CategoryTiles from "@modules/home/components/category-tiles"
import CollectionsShowcase from "@modules/home/components/collections-showcase"
import GenderBanners from "@modules/home/components/gender-banners"
import Hero from "@modules/home/components/hero"
import Lookbook from "@modules/home/components/lookbook"
import NewArrivals from "@modules/home/components/new-arrivals"
import PriceLinks from "@modules/home/components/price-links"
import SeasonalSpotlight from "@modules/home/components/seasonal-spotlight"
import SocialFeed from "@modules/home/components/social-feed"
import UspStrip from "@modules/home/components/usp-strip"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const title = "Thời trang tối giản hiện đại | Puzzles"
  const description =
    "Cửa hàng thời trang tối giản: quần áo Nam, Nữ, Trẻ em. Chất liệu tốt, phom dáng chuẩn, giao hàng toàn quốc."

  return {
    title,
    description,
    alternates: { canonical: `/${countryCode}` },
    openGraph: { title, description, type: "website" },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd(countryCode)} />
      <Hero />
      <SeasonalSpotlight />
      <PriceLinks />
      <CategoryTiles />
      <GenderBanners />
      <NewArrivals region={region} />
      <CollectionsShowcase />
      <Lookbook />
      <SocialFeed countryCode={countryCode} />
      <UspStrip />
    </>
  )
}
