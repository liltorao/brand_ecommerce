import { listProducts } from "@lib/data/products"
import { listSocialPosts, type SocialPlatform } from "@lib/data/social-posts"
import { getStorefrontContent } from "@lib/data/store-content"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

import AutoScrollRow from "./auto-scroll-row"

// Customer outfit strip: photos people posted on social media wearing the
// brand, drifting sideways under the brand-story block. Each photo credits
// the account, opens the original post, and lists the products worn. Posts
// are picked in admin → "Tuỳ chỉnh ảnh" → Mạng xã hội; the heading, hashtag
// and profile link come from "Nội dung cửa hàng". Renders nothing until at
// least one post is switched on.

const PLATFORM_LABEL: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
}

// Fewer photos than this cannot fill a wide screen twice over, so the row
// stays still (and is centred) instead of looping.
const MIN_POSTS_TO_LOOP = 5
// Product links listed under one photo.
const MAX_PRODUCTS_SHOWN = 2

const SocialFeed = async ({ countryCode }: { countryCode: string }) => {
  const posts = await listSocialPosts()

  if (!posts.length) {
    return null
  }

  const [{ social }, titles] = await Promise.all([
    getStorefrontContent(),
    productTitles(posts.flatMap((p) => p.product_handles), countryCode),
  ])

  const hashtag = social.hashtag?.trim().replace(/^#+/, "")
  const profileUrl = social.profile_url?.trim()

  return (
    <section className="py-10 small:py-14">
      <div className="content-container text-center">
        <p className="text-[12px] uppercase tracking-[0.3em] text-muted">
          {social.eyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl uppercase leading-tight text-ink small:text-[40px]">
          {social.title}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          {social.body}
          {hashtag && (
            <>
              {" "}
              Gắn thẻ <span className="font-medium text-ink">#{hashtag}</span>{" "}
              để xuất hiện tại đây.
            </>
          )}
        </p>
      </div>

      <div className="mt-8 small:mt-10">
        <AutoScrollRow
          loop={posts.length >= MIN_POSTS_TO_LOOP}
          label="Outfit từ mạng xã hội"
        >
          {posts.map((post) => {
            const platform = PLATFORM_LABEL[post.platform] ?? "Mạng xã hội"
            const credit = post.author_handle
              ? `@${post.author_handle}`
              : platform
            const products = post.product_handles
              .filter((handle) => titles.has(handle))
              .slice(0, MAX_PRODUCTS_SHOWN)

            return (
              <li
                key={post.id}
                className="w-[62vw] max-w-[260px] shrink-0 small:w-[280px] small:max-w-none"
              >
                <div className="group relative aspect-[4/5] overflow-hidden bg-paper-deep">
                  <Image
                    src={post.image_url}
                    alt={
                      post.caption ||
                      (post.author_handle ? `Outfit của ${credit}` : "Outfit")
                    }
                    fill
                    sizes="(max-width: 1024px) 62vw, 280px"
                    quality={70}
                    draggable={false}
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {/* A post with neither an account nor a link has no source
                      to credit, so it carries no label. */}
                  {(post.author_handle || post.post_url) && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-3 pb-3 pt-10">
                      <p className="truncate text-[13px] font-medium text-white">
                        {credit}
                      </p>
                      {post.author_handle && (
                        <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                          {platform}
                        </p>
                      )}
                    </div>
                  )}
                  {post.post_url && (
                    <a
                      href={post.post_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Xem bài đăng của ${credit} trên ${platform} (mở tab mới)`}
                      className="absolute inset-0"
                    />
                  )}
                </div>

                {products.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-1 px-1">
                    {products.map((handle) => (
                      <li key={handle}>
                        <LocalizedClientLink
                          href={`/products/${handle}`}
                          className="block truncate py-1 text-[12px] text-ink underline decoration-1 underline-offset-4 hover:opacity-70"
                        >
                          {titles.get(handle)}
                        </LocalizedClientLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </AutoScrollRow>
      </div>

      {profileUrl && (
        <div className="mt-8 text-center">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-underline text-ink"
          >
            Theo dõi Puzzles
          </a>
        </div>
      )}
    </section>
  )
}

// Titles of the tagged products that still exist and are published, by
// handle. A tag whose product was removed is simply not listed.
const productTitles = async (
  handles: string[],
  countryCode: string
): Promise<Map<string, string>> => {
  const unique = Array.from(new Set(handles))
  if (!unique.length) {
    return new Map()
  }
  const products = await listProducts({
    countryCode,
    queryParams: {
      handle: unique,
      limit: unique.length,
      fields: "id,title,handle",
    },
  })
    .then(({ response }) => response.products)
    .catch(() => [])

  return new Map(
    products.flatMap((p) => (p.handle ? [[p.handle, p.title] as const] : []))
  )
}

export default SocialFeed
