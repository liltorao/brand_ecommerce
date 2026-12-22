import { FREE_SHIPPING_THRESHOLD_VND } from "../../scripts/shared/vn-shipping";

// Shape of the storefront copy an operator can edit from the admin page
// "Nội dung cửa hàng". The storefront renders exactly these three blocks.
export type StorefrontContent = {
  // Lines that rotate in the black strip above the header.
  announcement_messages: string[];
  // The four promises in the ruled grid at the bottom of the home page.
  usp_items: { title: string; desc: string }[];
  // Brand-story block on the home page (photo + copy + link).
  story: {
    eyebrow: string;
    title: string;
    body: string;
    cta_label: string;
    link_url: string;
    image_url: string;
  };
};

export const STOREFRONT_CONTENT_KEY = "storefront";

const FREE_SHIPPING_LABEL = `${FREE_SHIPPING_THRESHOLD_VND / 1000}K`;

// Used until an operator saves their own copy, and for any block missing from
// a saved document. Mirrors the storefront's built-in fallback.
export const DEFAULT_STOREFRONT_CONTENT: StorefrontContent = {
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
};
