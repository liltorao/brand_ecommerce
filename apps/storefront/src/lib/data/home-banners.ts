"use server"

import { sdk } from "@lib/config"

export type HomeBanner = {
  id: string
  title: string
  eyebrow: string | null
  subtitle: string | null
  cta_label: string | null
  image_url: string
  link_url: string
  rank: number
}

// Live hero/campaign banners configured in the admin dashboard. Uses a short
// time-based revalidate (not indefinite force-cache) so banners edited in admin
// appear on the storefront within ~1 minute without a manual cache bust. Never
// throws — the home hero falls back to its built-in slides if this fails.
export const listHomeBanners = async (): Promise<HomeBanner[]> => {
  return await sdk.client
    .fetch<{ banners: HomeBanner[] }>("/store/home-banners", {
      next: { revalidate: 60 },
    })
    .then(({ banners }) => banners ?? [])
    .catch(() => [])
}
