// Cache tags shared by every visitor, so one call can refresh a kind of data
// for the whole storefront. The backend names these when an admin changes
// something (apps/backend/src/lib/revalidate-storefront.ts) — keep the two
// lists identical.
export const SHARED_CACHE_TAGS = [
  "products",
  "categories",
  "collections",
  "home-banners",
  "reviews",
  "store-content",
  "social-posts",
] as const

export type SharedCacheTag = (typeof SHARED_CACHE_TAGS)[number]

export const sharedCacheTag = (tag: SharedCacheTag) => `shared:${tag}`

export const isSharedCacheTag = (value: unknown): value is SharedCacheTag =>
  typeof value === "string" &&
  (SHARED_CACHE_TAGS as readonly string[]).includes(value)
