"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import SortProducts, {
  SortOptions,
} from "@modules/store/components/refinement-list/sort-products"
import { buildSearchParams } from "@modules/store/utils/search-params"

// Thin client wrapper so the (server) SearchResults component can render the
// shared sort dropdown without itself needing router/searchParams access.
export default function SortProductsClient({ sortBy }: { sortBy: SortOptions }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const setQueryParams = useCallback(
    (name: string, value: SortOptions) => {
      const query = buildSearchParams(searchParams, { [name]: value })
      router.push(query ? `${pathname}?${query}` : pathname)
    },
    [pathname, router, searchParams]
  )

  return <SortProducts sortBy={sortBy} setQueryParams={setQueryParams} />
}
