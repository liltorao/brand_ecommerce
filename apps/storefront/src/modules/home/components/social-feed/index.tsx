import { listSocialPosts, type SocialPlatform } from "@lib/data/social-posts"
import { getStorefrontContent } from "@lib/data/store-content"
import Image from "next/image"

import AutoScrollRow from "./auto-scroll-row"

// Customer outfit strip: photos people posted on social media wearing the
// brand, drifting sideways under the brand-story block. Each one is a card
// laid out like a post on a social feed — avatar and account name on top,
// the photo below, nothing else — and opens the original post. Posts are picked in admin →
// "Tuỳ chỉnh ảnh" → Mạng xã hội; the heading, hashtag and profile link come
// from "Nội dung cửa hàng". Renders nothing until at least one post is
// switched on.

const PLATFORM_LABEL: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
}

const SocialFeed = async () => {
  const posts = await listSocialPosts()

  if (!posts.length) {
    return null
  }

  const { social } = await getStorefrontContent()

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
        <AutoScrollRow label="Outfit từ mạng xã hội">
          {posts.map((post) => {
            const platform = PLATFORM_LABEL[post.platform] ?? "mạng xã hội"
            const handle = post.author_handle ? `@${post.author_handle}` : null

            return (
              <li
                key={post.id}
                className="group relative w-[66vw] max-w-[270px] shrink-0 border border-line bg-white small:w-[280px] small:max-w-none"
              >
                {/* Post header, as on a social feed: round avatar (the
                    account's initial — profile pictures are not stored) and
                    the account name. */}
                {handle && (
                  <div className="flex items-center gap-2.5 px-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-medium uppercase text-white"
                    >
                      {post.author_handle!.charAt(0)}
                    </span>
                    <span className="truncate text-[13px] font-medium text-ink">
                      {handle}
                    </span>
                  </div>
                )}
                <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
                  <Image
                    src={post.image_url}
                    alt={handle ? `Outfit của ${handle}` : "Outfit"}
                    fill
                    sizes="(max-width: 1024px) 66vw, 280px"
                    quality={70}
                    draggable={false}
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                {post.post_url && (
                  <a
                    href={post.post_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Xem bài đăng${
                      handle ? ` của ${handle}` : ""
                    } trên ${platform} (mở tab mới)`}
                    className="absolute inset-0"
                  />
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

export default SocialFeed
