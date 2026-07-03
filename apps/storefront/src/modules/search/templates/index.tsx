import { Suspense } from "react"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"

import SearchInput from "../components/search-input"
import SearchResults from "../components/search-results"
import SearchSuggestions from "../components/search-suggestions"

// Search page (wireframe screen 07): expanded search field at top, then
// either the empty-state suggestions panel (no `q` yet) or the results
// header + sort + grid (once a query is submitted). Both branches are
// server-rendered from the `q` URL param — no client-side product fetching.
export default function SearchTemplate({
  query,
  sortBy,
  page,
  countryCode,
}: {
  query?: string
  sortBy?: SortOptions
  page?: string
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const trimmedQuery = query?.trim()

  return (
    <div className="content-container py-6" data-testid="search-container">
      <div className="mx-auto mb-6 max-w-2xl">
        <SearchInput defaultValue={trimmedQuery} />
      </div>

      {!trimmedQuery ? (
        <SearchSuggestions countryCode={countryCode} />
      ) : (
        <Suspense fallback={<SkeletonProductGrid />} key={`${trimmedQuery}-${sort}-${pageNumber}`}>
          <SearchResults
            query={trimmedQuery}
            sortBy={sort}
            page={pageNumber}
            countryCode={countryCode}
          />
        </Suspense>
      )}
    </div>
  )
}
