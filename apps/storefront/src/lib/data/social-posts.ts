"use server"

import { sdk } from "@lib/config"

import { getCatalogCacheOptions } from "./cookies"

export type SocialPlatform = "instagram" | "tiktok" | "facebook"

export type SocialPost = {
  id: string
  image_url: string
  platform: SocialPlatform
  post_url: string | null
  author_handle: string | null
  caption: string | null
  // Handles of the products worn in the photo.
  product_handles: string[]
}

// Customer outfit posts picked in admin → "Tuỳ chỉnh ảnh" → Mạng xã hội, in
// display order. Refreshed as soon as a post is saved in admin, with a
// one-minute lifetime as fallback. Never throws — the home page simply shows
// no outfit strip if this fails.
export const listSocialPosts = async (): Promise<SocialPost[]> => {
  return await sdk.client
    .fetch<{ posts: SocialPost[] }>("/store/social-posts", {
      next: await getCatalogCacheOptions("social-posts"),
    })
    .then(({ posts }) => posts ?? [])
    .catch(() => [])
}
