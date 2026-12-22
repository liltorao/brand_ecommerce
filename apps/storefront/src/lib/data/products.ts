"use server"

import { sdk } from "@lib/config"
import {
  COLOR_OPTION_TITLES,
  SIZE_OPTION_TITLES,
  matchesOptionTitle,
} from "@lib/util/product-options"
import { sortProducts } from "@lib/util/sort-products"
import { HttpTypes } from "@medusajs/types"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { getAuthHeaders, getCatalogCacheOptions } from "./cookies"
import { getRegion, retrieveRegion } from "./regions"

export const listProducts = async ({
  pageParam = 1,
  queryParams,
  countryCode,
  regionId,
}: {
  pageParam?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  countryCode?: string
  regionId?: string
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
}> => {
  if (!countryCode && !regionId) {
    throw new Error("Country code or region ID is required")
  }

  const limit = queryParams?.limit || 12
  const _pageParam = Math.max(pageParam, 1)
  const offset = _pageParam === 1 ? 0 : (_pageParam - 1) * limit

  let region: HttpTypes.StoreRegion | undefined | null

  if (countryCode) {
    region = await getRegion(countryCode)
  } else {
    region = await retrieveRegion(regionId!)
  }

  if (!region) {
    return {
      response: { products: [], count: 0 },
      nextPage: null,
    }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  // Short time-based revalidation (not indefinite force-cache), so edits made
  // in the admin — photos, prices, stock — reach the storefront within ~1 min.
  const next = {
    ...(await getCatalogCacheOptions("products")),
    revalidate: 60,
  }

  return sdk.client
    .fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      `/store/products`,
      {
        method: "GET",
        query: {
          limit,
          offset,
          region_id: region?.id,
          fields:
            "*images,*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+tags,",
          ...queryParams,
        },
        headers,
        next,
      }
    )
    .then(({ products, count }) => {
      const nextPage = count > offset + limit ? pageParam + 1 : null

      return {
        response: {
          products,
          count,
        },
        nextPage: nextPage,
        queryParams,
      }
    })
}

export type SearchSuggestion = {
  id: string
  title: string
  handle: string
  thumbnail: string | null
  price: number | null
  currencyCode: string
}

// Lightweight typeahead search for the header dropdown: hits the store
// product-list `q` param (Medusa built-in search) with a tiny field set and a
// low limit, returning just what a suggestion row renders (title, thumbnail,
// min price). Kept separate from `listProducts` so the header autocomplete
// stays fast and doesn't drag in variants/images/metadata.
export const searchProductsSuggestions = async ({
  query,
  countryCode,
  limit = 6,
}: {
  query: string
  countryCode: string
  limit?: number
}): Promise<SearchSuggestion[]> => {
  const trimmed = query.trim()
  if (!trimmed) {
    return []
  }

  const region = await getRegion(countryCode)
  if (!region) {
    return []
  }

  const headers = { ...(await getAuthHeaders()) }
  const next = { ...(await getCatalogCacheOptions("products")), revalidate: 60 }

  const { products } = await sdk.client.fetch<{
    products: HttpTypes.StoreProduct[]
    count: number
  }>(`/store/products`, {
    method: "GET",
    query: {
      q: trimmed,
      limit,
      offset: 0,
      region_id: region.id,
      fields: "id,title,handle,thumbnail,*variants.calculated_price",
    },
    headers,
    next,
  })

  return products.map((product) => {
    const amounts = (product.variants ?? [])
      .map((v) => v.calculated_price?.calculated_amount)
      .filter((a): a is number => typeof a === "number")

    return {
      id: product.id,
      title: product.title,
      handle: product.handle,
      thumbnail: product.thumbnail ?? null,
      price: amounts.length ? Math.min(...amounts) : null,
      currencyCode:
        product.variants?.[0]?.calculated_price?.currency_code ??
        region.currency_code,
    }
  })
}

// Fields needed by `listProductsWithSort` beyond the base product-list default:
// variant option values + their option title, so we can bucket "Size"/"Color"
// values for the PLP/search facet filters below (store product-list API has no
// `options`/`variants.options.value` filter param — confirmed via spike against
// the running backend, see PLAN notes — so size/color/price are filtered
// in-memory over the same 100-item batch already fetched for sorting).
const PRODUCT_LIST_FIELDS =
  "*images,*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+tags,+variants.options.value,+variants.options.option.title"

const collectOptionValues = (
  products: HttpTypes.StoreProduct[],
  candidateTitles: string[]
): string[] => {
  const values = new Set<string>()

  for (const product of products) {
    for (const variant of product.variants ?? []) {
      for (const optionValue of variant.options ?? []) {
        if (matchesOptionTitle(optionValue.option?.title, candidateTitles)) {
          values.add(optionValue.value)
        }
      }
    }
  }

  return Array.from(values).sort()
}

const productMinPrice = (product: HttpTypes.StoreProduct): number | null => {
  const amounts = (product.variants ?? [])
    .map((v) => v.calculated_price?.calculated_amount)
    .filter((a): a is number => typeof a === "number")

  return amounts.length ? Math.min(...amounts) : null
}

export type ProductListFacets = {
  sizes: string[]
  colors: string[]
  priceMin: number
  priceMax: number
}

const buildFacets = (products: HttpTypes.StoreProduct[]): ProductListFacets => {
  const prices = products
    .map(productMinPrice)
    .filter((p): p is number => p !== null)

  return {
    sizes: collectOptionValues(products, SIZE_OPTION_TITLES),
    colors: collectOptionValues(products, COLOR_OPTION_TITLES),
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
  }
}

const productMatchesSelectedOptionValues = (
  product: HttpTypes.StoreProduct,
  candidateTitles: string[],
  selected: string[]
): boolean => {
  if (!selected.length) {
    return true
  }

  return (product.variants ?? []).some((variant) =>
    (variant.options ?? []).some(
      (optionValue) =>
        matchesOptionTitle(optionValue.option?.title, candidateTitles) &&
        selected.includes(optionValue.value)
    )
  )
}

export type ProductListFilters = {
  sizes?: string[]
  colors?: string[]
  minPrice?: number
  maxPrice?: number
}

const filterProductsInMemory = (
  products: HttpTypes.StoreProduct[],
  filters: ProductListFilters
): HttpTypes.StoreProduct[] =>
  products.filter((product) => {
    if (
      !productMatchesSelectedOptionValues(
        product,
        SIZE_OPTION_TITLES,
        filters.sizes ?? []
      )
    ) {
      return false
    }

    if (
      !productMatchesSelectedOptionValues(
        product,
        COLOR_OPTION_TITLES,
        filters.colors ?? []
      )
    ) {
      return false
    }

    if (filters.minPrice != null || filters.maxPrice != null) {
      const price = productMinPrice(product)

      if (price === null) {
        return false
      }
      if (filters.minPrice != null && price < filters.minPrice) {
        return false
      }
      if (filters.maxPrice != null && price > filters.maxPrice) {
        return false
      }
    }

    return true
  })

/**
 * This will fetch 100 products to the Next.js cache and sort them based on the sortBy parameter.
 * It will then return the paginated products based on the page and limit parameters.
 *
 * Also applies optional size/color/price filters in-memory (see PRODUCT_LIST_FIELDS
 * comment above for why) and returns `facets` — the size/color/price values available
 * across the unfiltered batch — so filter UIs can render their options.
 */
export const listProductsWithSort = async ({
  page = 0,
  queryParams,
  sortBy = "created_at",
  countryCode,
  sizes,
  colors,
  minPrice,
  maxPrice,
}: {
  page?: number
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  sortBy?: SortOptions
  countryCode: string
  sizes?: string[]
  colors?: string[]
  minPrice?: number
  maxPrice?: number
}): Promise<{
  response: { products: HttpTypes.StoreProduct[]; count: number }
  nextPage: number | null
  queryParams?: HttpTypes.FindParams & HttpTypes.StoreProductListParams
  facets: ProductListFacets
}> => {
  const limit = queryParams?.limit || 12

  const {
    response: { products },
  } = await listProducts({
    pageParam: 0,
    queryParams: {
      ...queryParams,
      limit: 100,
      fields: queryParams?.fields ?? PRODUCT_LIST_FIELDS,
    },
    countryCode,
  })

  const facets = buildFacets(products)

  const filteredProducts = filterProductsInMemory(products, {
    sizes,
    colors,
    minPrice,
    maxPrice,
  })

  const sortedProducts = sortProducts(filteredProducts, sortBy)
  const count = sortedProducts.length

  const pageParam = (page - 1) * limit

  const nextPage = count > pageParam + limit ? pageParam + limit : null

  const paginatedProducts = sortedProducts.slice(pageParam, pageParam + limit)

  return {
    response: {
      products: paginatedProducts,
      count,
    },
    nextPage,
    queryParams,
    facets,
  }
}
