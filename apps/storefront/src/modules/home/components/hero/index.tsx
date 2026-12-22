import { listHomeBanners } from "@lib/data/home-banners"
import HeroCarousel, { HeroSlide } from "./hero-carousel"

// Built-in fallback slides shown when no banners are configured in admin, so
// the home hero never renders empty. Photography is royalty-free Unsplash
// (self-hosted under public/hero/ — see CREDITS.txt).
const FALLBACK_SLIDES: HeroSlide[] = [
  {
    image: "/hero/slide-editorial.jpg",
    eyebrow: "Bộ sưu tập Thu Đông 2026",
    title: "Chuẩn phom. Chất riêng.",
    description:
      "Áo khoác, hoodie, sơ mi cho Nam & Nữ — chất liệu tốt, phom dáng chuẩn, dễ phối mỗi ngày.",
    cta: "Khám phá bộ sưu tập",
    href: "/store",
  },
  {
    image: "/hero/slide-sale.jpg",
    eyebrow: "Ưu đãi tuần này",
    title: "Giảm đến 30%",
    description: "Săn ngay các thiết kế bán chạy trước khi hết size yêu thích.",
    cta: "Mua ngay",
    href: "/store",
  },
  {
    image: "/hero/slide-basics.jpg",
    eyebrow: "Everyday Basics",
    title: "Tủ đồ cơ bản",
    description:
      "Những item nền tảng mặc bền theo năm tháng — tối giản, tinh tế, đúng chất Puzzles.",
    cta: "Xem sản phẩm",
    href: "/store",
  },
]

// Puzzles home hero (design_handoff screen 01). Banners are managed in the
// admin dashboard ("Banner trang chủ"); when none are live, the built-in
// slides above are shown instead.
const Hero = async () => {
  const banners = await listHomeBanners()

  const slides: HeroSlide[] = banners.length
    ? banners.map((b) => ({
        image: b.image_url,
        eyebrow: b.eyebrow ?? "",
        title: b.title,
        description: b.subtitle ?? "",
        cta: b.cta_label?.trim() || "Khám phá",
        href: b.link_url,
      }))
    : FALLBACK_SLIDES

  return <HeroCarousel slides={slides} />
}

export default Hero
