"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCatalogCacheOptions } from "./cookies"

// Collection cover images live in `metadata.thumbnail` (set from admin "Tuỳ chỉnh
// ảnh" → tab Bộ sưu tập). We use a short time-based `revalidate` (not indefinite
// force-cache) so admin image edits appear on the storefront within ~1 minute,
// mirroring the home-banner data fn. `metadata` is requested explicitly wherever
// `fields` is narrowed, otherwise the cover would be dropped from the response.
export const retrieveCollection = async (id: string) => {
  const next = {
    ...(await getCatalogCacheOptions("collections")),
    revalidate: 60,
  }

  return await sdk.client
    .fetch<{ collection: HttpTypes.StoreCollection }>(
      `/store/collections/${id}`,
      {
        next,
      }
    )
    .then(({ collection }) => collection)
}

export const listCollections = async (
  queryParams: Record<string, string> = {}
): Promise<{ collections: HttpTypes.StoreCollection[]; count: number }> => {
  const next = {
    ...(await getCatalogCacheOptions("collections")),
    revalidate: 60,
  }

  queryParams.limit = queryParams.limit || "100"
  queryParams.offset = queryParams.offset || "0"
  // The store /collections endpoint omits `metadata` from its default field set,
  // so the cover (metadata.thumbnail) would be dropped. Request it explicitly
  // unless the caller already narrowed `fields` for its own purpose.
  queryParams.fields = queryParams.fields || "id,title,handle,metadata"

  return await sdk.client
    .fetch<{ collections: HttpTypes.StoreCollection[]; count: number }>(
      "/store/collections",
      {
        query: queryParams,
        next,
      }
    )
    .then(({ collections }) => ({ collections, count: collections.length }))
}

export const getCollectionByHandle = async (
  handle: string
): Promise<HttpTypes.StoreCollection | null> => {
  const next = {
    ...(await getCatalogCacheOptions("collections")),
    revalidate: 60,
  }

  return await sdk.client
    .fetch<HttpTypes.StoreCollectionListResponse>(`/store/collections`, {
      // A bare field list replaces the defaults, so title and handle must be
      // named here too or the page renders without them.
      query: { handle, fields: "id,title,handle,metadata,*products" },
      next,
    })
    .then(({ collections }) => collections[0] || null)
}
