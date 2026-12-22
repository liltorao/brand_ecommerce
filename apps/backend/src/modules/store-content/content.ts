import { FREE_SHIPPING_THRESHOLD_VND } from "../../scripts/shared/vn-shipping";

// Everything on the storefront an operator can edit from the admin page
// "Nội dung cửa hàng".
//
// Any text may contain the placeholder {freeship}; the storefront replaces it
// with the current threshold written short ("500K"), so changing the
// threshold updates every sentence that mentions it.
export type StorefrontContent = {
  // Items total (VND, as-is) from which shipping is free. Saving it also
  // rewrites the conditional 0₫ price on the Vietnam shipping options, so
  // the promise and what checkout charges cannot drift apart.
  free_shipping_threshold: number;
  // Lines that rotate in the black strip above the header.
  announcement_messages: string[];
  // "Mua theo giá" boxes under the home hero; each opens the listing
  // filtered to [min, max] (either side may be open).
  price_bands: { label: string; min: number | null; max: number | null }[];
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
    // Optional muted loop played over the photo; empty means photo only.
    video_url?: string;
  };
  // Heading of the customer outfit strip under the brand story on the home
  // page (the photos themselves are managed in "Tuỳ chỉnh ảnh" → Mạng xã hội).
  // The hashtag and profile link are optional: left empty, the invitation to
  // tag the brand is not shown.
  social: {
    eyebrow: string;
    title: string;
    body: string;
    hashtag?: string;
    profile_url?: string;
  };
  // /offers page: hero copy and the benefit cards.
  offers: {
    hero_title: string;
    hero_body: string;
    benefits: { title: string; body: string }[];
  };
  // /about page.
  about: {
    hero_eyebrow: string;
    hero_title: string;
    hero_body: string;
    story_title: string;
    story_paragraphs: string[];
    stats: { value: string; label: string }[];
    pillars_title: string;
    pillars: { title: string; body: string }[];
    cta_title: string;
    cta_body: string;
  };
};

export const STOREFRONT_CONTENT_KEY = "storefront";

// Used until an operator saves their own copy, and for any block missing from
// a saved document. Mirrors the storefront's built-in fallback
// (apps/storefront/src/lib/util/store-content-fallback.ts).
export const DEFAULT_STOREFRONT_CONTENT: StorefrontContent = {
  free_shipping_threshold: FREE_SHIPPING_THRESHOLD_VND,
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
      "Puzzles lấy cảm hứng từ một quán bar huyền thoại trong sitcom — nơi một nhóm bạn biến những buổi tối bình thường thành câu chuyện đáng nhớ. Chúng tôi mang tinh thần ấy vào tủ đồ: mỗi món là một mảnh ghép để bạn tự lắp nên phong cách của riêng mình.",
    story_title: "Câu chuyện của chúng tôi",
    story_paragraphs: [
      "Trong một bộ sitcom được nhiều người yêu thích, có một quán bar tên là Puzzles. Điều buồn cười là: chẳng ai giải thích nổi vì sao nó lại mang cái tên đó. Và đó mới chính là điều hay. Cái tên là một câu đố — một lời mời để mỗi người tự tìm câu trả lời cho riêng mình.",
      "Chúng tôi mê ý tưởng đó. Với chúng tôi, thời trang cũng là một trò ghép hình: những mảnh cơ bản — áo thun, hoodie, sơ mi — không có một cách mặc “đúng” duy nhất. Bạn xếp chúng lại theo cách của bạn, và lời giải của mỗi người luôn khác nhau.",
      "Vì sao lại là Puzzles? Đó chính là câu đố — và câu trả lời nằm ở cách bạn mặc.",
    ],
    stats: [
      { value: "30 ngày", label: "Đổi trả miễn phí" },
      { value: "{freeship}", label: "Freeship toàn quốc" },
      { value: "100%", label: "Chất liệu tuyển chọn" },
    ],
    pillars_title: "Giá trị cốt lõi",
    pillars: [
      {
        title: "Mảnh ghép linh hoạt",
        body: "Mỗi thiết kế phối được với phần còn lại trong tủ đồ. Bảng màu trung tính, phom gọn — ghép kiểu nào cũng ăn nhập.",
      },
      {
        title: "Chất liệu bền vững",
        body: "Cotton, nỉ bông và vải kỹ thuật được tuyển chọn kỹ — thoáng, giữ form và bền qua nhiều lần giặt.",
      },
      {
        title: "Giá minh bạch",
        body: "Bán trực tiếp không qua trung gian, giữ mức giá hợp lý cho chất lượng bạn thực sự nhận được.",
      },
      {
        title: "Câu chuyện của bạn",
        body: "Không có luật mặc cố định. Chúng tôi làm nền, bạn viết nên phong cách — mỗi người một lời giải.",
      },
    ],
    cta_title: "Ghép nên phong cách của bạn",
    cta_body:
      "Khám phá những mảnh ghép cơ bản — áo thun, hoodie và sơ mi — và tự tìm lời giải cho riêng mình.",
  },
};
