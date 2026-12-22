"use server"

import { sdk } from "@lib/config"
import { FREE_SHIPPING_LABEL } from "@lib/util/free-shipping"

import { getCatalogCacheOptions } from "./cookies"

// Storefront copy the operator edits in admin → "Nội dung cửa hàng".
export type StorefrontContent = {
  announcement_messages: string[]
  usp_items: { title: string; desc: string }[]
  story: {
    eyebrow: string
    title: string
    body: string
    cta_label: string
    link_url: string
    image_url: string
  }
}

// Shown only if the backend cannot be reached, so these blocks never render
// empty. Mirrors the backend defaults (modules/store-content/content.ts).
const FALLBACK: StorefrontContent = {
  announcement_messages: [
    `Freeship cho đơn từ ${FREE_SHIPPING_LABEL}`,
    "Đổi trả trong 30 ngày",
    "Thanh toán khi nhận hàng (COD)",
  ],
  usp_items: [
    { title: `Freeship từ ${FREE_SHIPPING_LABEL}`, desc: "Giao nhanh toàn quốc." },
    { title: "Đổi trả 30 ngày", desc: "Miễn phí, không cần lý do." },
    { title: "Thanh toán an toàn", desc: "COD & chuyển khoản." },
    { title: "Chất lượng đảm bảo", desc: "Kiểm định trước khi giao." },
  ],
  story: {
    eyebrow: "Về Puzzles",
    title: "Tối giản cho nhịp sống hằng ngày",
    body: "Chất liệu bền, phom dáng chuẩn — mỗi thiết kế của Puzzles đồng hành cùng bạn trong mọi khoảnh khắc.",
    cta_label: "Khám phá câu chuyện",
    link_url: "/about",
    image_url: "/hero/story.jpg",
  },
}

// Refreshed the moment the operator saves, one-minute lifetime as fallback.
// Never throws.
export const getStorefrontContent = async (): Promise<StorefrontContent> => {
  return await sdk.client
    .fetch<{ content: StorefrontContent }>("/store/store-content", {
      next: await getCatalogCacheOptions("store-content"),
    })
    .then(({ content }) => ({ ...FALLBACK, ...content }))
    .catch(() => FALLBACK)
}
