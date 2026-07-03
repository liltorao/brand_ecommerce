"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { listProducts } from "./products"

// Client for the `wishlist` store module (backend: src/modules/wishlist).
// The backend returns product ids only; full priced products are hydrated via
// the shared product list API so pricing/region logic stays in one place.
// Every call is wrapped so the UI degrades to a neutral state on error.

type WishlistIdsResponse = { product_ids: string[] }

// Toggle result lets the UI tell "guest → send to login" apart from a real
// backend error (where we just roll back the optimistic heart).
export type WishlistToggleResult = { ok: boolean; unauthenticated?: boolean }

const WISHLIST_TAG = "wishlist"

export const listWishlistProductIds = async (): Promise<string[]> => {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return []
  }

  const next = {
    ...(await getCacheOptions(WISHLIST_TAG)),
  }

  return sdk.client
    .fetch<WishlistIdsResponse>(`/store/customers/me/wishlist`, {
      method: "GET",
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ product_ids }) => product_ids ?? [])
    .catch(() => [])
}

// Returns the full (priced) products on the customer's wishlist for `countryCode`.
export const listWishlist = async (
  countryCode: string
): Promise<HttpTypes.StoreProduct[]> => {
  const productIds = await listWishlistProductIds()

  if (!productIds.length) {
    return []
  }

  const {
    response: { products },
  } = await listProducts({
    countryCode,
    queryParams: { id: productIds, limit: productIds.length },
  }).catch(() => ({ response: { products: [], count: 0 } }))

  // Preserve the wishlist order (product list API doesn't guarantee it).
  const byId = new Map(products.map((p) => [p.id, p]))
  return productIds
    .map((id) => byId.get(id))
    .filter((p): p is HttpTypes.StoreProduct => Boolean(p))
}

const revalidateWishlist = async () => {
  const cacheTag = await getCacheOptions(WISHLIST_TAG)
  if ("tags" in cacheTag) {
    revalidateTag(cacheTag.tags[0])
  }
}

export const addToWishlist = async (
  productId: string
): Promise<WishlistToggleResult> => {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return { ok: false, unauthenticated: true }
  }

  return sdk.client
    .fetch(`/store/customers/me/wishlist`, {
      method: "POST",
      headers,
      body: { product_id: productId },
    })
    .then(async () => {
      await revalidateWishlist()
      return { ok: true }
    })
    .catch(() => ({ ok: false }))
}

export const removeFromWishlist = async (
  productId: string
): Promise<WishlistToggleResult> => {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return { ok: false, unauthenticated: true }
  }

  return sdk.client
    .fetch(`/store/customers/me/wishlist/${productId}`, {
      method: "DELETE",
      headers,
    })
    .then(async () => {
      await revalidateWishlist()
      return { ok: true }
    })
    .catch(() => ({ ok: false }))
}
