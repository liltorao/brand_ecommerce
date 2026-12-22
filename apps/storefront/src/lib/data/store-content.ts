"use server"

import { sdk } from "@lib/config"
import { freeShippingLabel } from "@lib/util/free-shipping"
import {
  fillPlaceholders,
  STOREFRONT_CONTENT_FALLBACK,
  StorefrontContent,
} from "@lib/util/store-content-fallback"

import { getCatalogCacheOptions } from "./cookies"

export type ResolvedStorefrontContent = StorefrontContent & {
  // The threshold written short ("500K"), for copy.
  free_shipping_label: string
}

// Storefront copy from admin → "Nội dung cửa hàng", with {freeship} already
// replaced. Refreshed the moment the operator saves (one-minute lifetime as
// fallback). Never throws: falls back to built-in copy.
export const getStorefrontContent =
  async (): Promise<ResolvedStorefrontContent> => {
    const content = await sdk.client
      .fetch<{ content: StorefrontContent }>("/store/store-content", {
        next: await getCatalogCacheOptions("store-content"),
      })
      .then(({ content }) => ({ ...STOREFRONT_CONTENT_FALLBACK, ...content }))
      .catch(() => STOREFRONT_CONTENT_FALLBACK)

    const label = freeShippingLabel(content.free_shipping_threshold)

    return { ...fillPlaceholders(content, label), free_shipping_label: label }
  }
