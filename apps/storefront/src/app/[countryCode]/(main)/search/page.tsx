import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import SearchTemplate from "@modules/search/templates"

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{
    q?: string
    sortBy?: SortOptions
    page?: string
  }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode } = await props.params

  return {
    title: "Tìm kiếm | Puzzles",
    description: "Tìm kiếm sản phẩm thời trang tại Puzzles.",
    alternates: { canonical: `/${countryCode}/search` },
    // Query-driven result pages carry no standalone SEO value.
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { q, sortBy, page } = searchParams

  return (
    <SearchTemplate
      query={q}
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
    />
  )
}
