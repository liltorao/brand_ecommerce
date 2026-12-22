"use server"

import { sdk } from "@lib/config"

import { getCatalogCacheOptions } from "./cookies"

export type HomeBanner = {
  id: string
  title: string
  eyebrow: string | null
  subtitle: string | null
  cta_label: string | null
  image_url: string
  video_url: string | null
  link_url: string
  rank: number
}

// Live hero/campaign banners configured in the admin dashboard. Refreshed as
// soon as a banner is saved in admin, with a one-minute lifetime as fallback. Never
// throws — the home hero falls back to its built-in slides if this fails.
export const listHomeBanners = async (): Promise<HomeBanner[]> => {
  return await sdk.client
    .fetch<{ banners: HomeBanner[] }>("/store/home-banners", {
      next: await getCatalogCacheOptions("home-banners"),
    })
    .then(({ banners }) => banners ?? [])
    .catch(() => [])
}
