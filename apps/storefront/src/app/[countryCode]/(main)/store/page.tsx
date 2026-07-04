import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    size?: string
    color?: string
    minPrice?: string
    maxPrice?: string
    cols?: string
  }>
  params: Promise<{
    countryCode: string
  }>
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { countryCode } = await props.params
  const title = "Cửa hàng | Puzzles"
  const description =
    "Khám phá toàn bộ sản phẩm thời trang Puzzles — áo thun, hoodie, sơ mi."

  return {
    title,
    description,
    alternates: { canonical: `/${countryCode}/store` },
    openGraph: { title, description, type: "website" },
  }
}

export default async function StorePage(props: Params) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { sortBy, page, size, color, minPrice, maxPrice, cols } = searchParams

  return (
    <StoreTemplate
      sortBy={sortBy}
      page={page}
      size={size}
      color={color}
      minPrice={minPrice}
      maxPrice={maxPrice}
      cols={cols}
      countryCode={params.countryCode}
    />
  )
}
