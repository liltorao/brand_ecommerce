"use server"

import { sdk } from "@lib/config"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions } from "./cookies"

// Client for the `productReview` store module (backend: src/modules/product-review).
// GET is public (approved reviews only); POST requires an authenticated customer.

export type ProductReview = {
  id: string
  product_id: string
  customer_name: string | null
  rating: number
  title: string | null
  content: string | null
  images: string[] | null
  is_anonymous: boolean
  created_at: string
}

export type ProductReviewsResult = {
  reviews: ProductReview[]
  count: number
  average_rating: number
}

const EMPTY: ProductReviewsResult = {
  reviews: [],
  count: 0,
  average_rating: 0,
}

export const listProductReviews = async (
  productId: string
): Promise<ProductReviewsResult> => {
  // Reviews change when an admin moderates them, which the storefront cannot
  // observe, so the list expires on a short TTL (and on the tag after a
  // shopper submits one) instead of being cached indefinitely.
  const next = {
    ...(await getCacheOptions(`reviews-${productId}`)),
    revalidate: 60,
  }

  return sdk.client
    .fetch<ProductReviewsResult>(`/store/products/${productId}/reviews`, {
      method: "GET",
      next,
    })
    .then((res) => res ?? EMPTY)
    .catch(() => EMPTY)
}

export type CreateReviewInput = {
  rating: number
  title?: string | null
  content?: string | null
  images?: string[] | null
  is_anonymous?: boolean
  customer_name?: string | null
}

export const createProductReview = async (
  productId: string,
  input: CreateReviewInput
): Promise<{ ok: boolean; error?: string }> => {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return { ok: false, error: "Bạn cần đăng nhập để gửi đánh giá." }
  }

  return sdk.client
    .fetch(`/store/products/${productId}/reviews`, {
      method: "POST",
      headers,
      body: input,
    })
    .then(async () => {
      const cacheTag = await getCacheOptions(`reviews-${productId}`)
      if ("tags" in cacheTag) {
        revalidateTag(cacheTag.tags[0])
      }
      return { ok: true }
    })
    .catch(() => ({
      ok: false,
      error: "Không thể gửi đánh giá. Vui lòng thử lại.",
    }))
}
