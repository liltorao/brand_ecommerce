import { FREE_SHIPPING_THRESHOLD } from "./free-shipping"

// Storefront copy the operator edits in admin → "Nội dung cửa hàng". Any text
// may contain {freeship}, replaced with the current threshold ("500K").
export type StorefrontContent = {
  free_shipping_threshold: number
  announcement_messages: string[]
  price_bands: { label: string; min: number | null; max: number | null }[]
  usp_items: { title: string; desc: string }[]
  story: {
    eyebrow: string
    title: string
    body: string
    cta_label: string
    link_url: string
    image_url: string
    video_url?: string
  }
  social: {
    eyebrow: string
    title: string
    body: string
    hashtag?: string
    profile_url?: string
  }
  offers: {
    hero_title: string
    hero_body: string
    benefits: { title: string; body: string }[]
  }
  about: {
    hero_eyebrow: string
    hero_title: string
    hero_body: string
    story_title: string
    story_paragraphs: string[]
    stats: { value: string; label: string }[]
    pillars_title: string
    pillars: { title: string; body: string }[]
    cta_title: string
    cta_body: string
  }
}

// Shown only if the backend cannot be reached, so no block renders empty.
// Mirrors the backend defaults (apps/backend/src/modules/store-content/
// content.ts) — the short blocks in full, the long pages in brief.
export const STOREFRONT_CONTENT_FALLBACK: StorefrontContent = {
  free_shipping_threshold: FREE_SHIPPING_THRESHOLD,
  announcement_messages: [
    "Freeship cho đơn từ {freeship}",
    "Đổi trả trong 30 ngày",
    "Thanh toán khi nhận hàng (COD)",
  ],
  price_bands: [
    { label: "Dưới 250K", min: null, max: 250000 },
    { label: "250K – 350K", min: 250000, max: 350000 },
    { label: "350K – 400K", min: 350000, max: 400000 },
    { label: "Trên 400K", min: 400000, max: null },
  ],
  usp_items: [
    { title: "Freeship từ {freeship}", desc: "Giao nhanh toàn quốc." },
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
    video_url: "/video/story-studio.mp4",
  },
  social: {
    eyebrow: "Mặc cùng Puzzles",
    title: "Phong cách của bạn",
    body: "Những outfit mọi người phối với đồ Puzzles và chia sẻ trên mạng xã hội.",
    hashtag: "",
    profile_url: "",
  },
  offers: {
    hero_title: "Ưu đãi & Quyền lợi",
    hero_body:
      "Mua sắm tại Puzzles luôn kèm những quyền lợi thiết thực — giao nhanh, đổi trả dễ dàng và thanh toán khi nhận hàng.",
    benefits: [
      {
        title: "Freeship đơn từ {freeship}",
        body: "Miễn phí giao hàng toàn quốc cho mọi đơn từ {freeship}.",
      },
      {
        title: "Đổi trả trong 30 ngày",
        body: "Không vừa ý? Đổi hoặc trả trong vòng 30 ngày, thủ tục đơn giản.",
      },
      {
        title: "Thanh toán COD",
        body: "Thanh toán khi nhận hàng — kiểm tra sản phẩm trước khi trả tiền.",
      },
    ],
  },
  about: {
    hero_eyebrow: "Về chúng tôi",
    hero_title: "Puzzles",
    hero_body:
      "Mỗi món đồ là một mảnh ghép để bạn tự lắp nên phong cách của riêng mình.",
    story_title: "Câu chuyện của chúng tôi",
    story_paragraphs: [
      "Với chúng tôi, thời trang là một trò ghép hình: những mảnh cơ bản — áo thun, hoodie, sơ mi — không có một cách mặc “đúng” duy nhất.",
    ],
    stats: [
      { value: "30 ngày", label: "Đổi trả miễn phí" },
      { value: "{freeship}", label: "Freeship toàn quốc" },
      { value: "100%", label: "Chất liệu tuyển chọn" },
    ],
    pillars_title: "Giá trị cốt lõi",
    pillars: [
      { title: "Mảnh ghép linh hoạt", body: "Mỗi thiết kế phối được với phần còn lại trong tủ đồ." },
      { title: "Chất liệu bền vững", body: "Thoáng, giữ form và bền qua nhiều lần giặt." },
      { title: "Giá minh bạch", body: "Bán trực tiếp không qua trung gian." },
      { title: "Câu chuyện của bạn", body: "Chúng tôi làm nền, bạn viết nên phong cách." },
    ],
    cta_title: "Ghép nên phong cách của bạn",
    cta_body: "Khám phá những mảnh ghép cơ bản và tự tìm lời giải cho riêng mình.",
  },
}

// Replaces {freeship} in every string of the document.
export const fillPlaceholders = <T,>(value: T, freeship: string): T => {
  if (typeof value === "string") {
    return value.split("{freeship}").join(freeship) as T
  }
  if (Array.isArray(value)) {
    return value.map((item) => fillPlaceholders(item, freeship)) as T
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, fillPlaceholders(v, freeship)])
    ) as T
  }
  return value
}
