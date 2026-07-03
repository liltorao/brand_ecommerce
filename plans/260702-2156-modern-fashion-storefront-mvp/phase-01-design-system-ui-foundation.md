---
phase: 1
title: Design System & UI Foundation
status: completed
effort: M
---

# Phase 1: Design System & UI Foundation

## Overview
Xây nền giao diện thời trang hiện đại: design tokens (màu/typography/spacing), redesign product card, hero + section trang chủ, shell layout (header/footer) — làm baseline cho mọi phase sau.

<!-- Updated: Re-plan Session 2 — pivot tham chiếu sang O Lingerie. Đã ship v1 (Uniqlo minimal + accent đỏ #e60012). Cần REWORK palette sang tối giản editorial O Lingerie (PROVISIONAL, chờ user xác nhận) + bổ sung cấu trúc trang chủ. -->
**⚠️ Re-plan Session 2 (đã ship v1, cần rework):**
- v1 đã ship: Uniqlo-minimal + accent **đỏ `#e60012`** (tokens `brand`/`ink` trong `tailwind.config.js`, hero/nav/footer/product-card).
- **Rework palette (provisional):** đỏ Uniqlo → **tối giản editorial O Lingerie**: nền kem/off-white, chữ đen `ink`, accent **neutral/taupe nhẹ** (bỏ đỏ, không hồng nội y), sans-serif thanh lịch. Đổi token `brand` → tông trung tính; giữ hệ `ink`.
- **Bổ sung cấu trúc trang chủ kiểu O Lingerie:** thanh feature (Đổi trả/Giao nhanh/Thanh toán an toàn/Tư vấn), grid "Shop by category", carousel Best Sellers + New Arrivals, khối Collections, newsletter 10%, brand mission.

## Requirements
- Functional: product card mới (hover đổi ảnh, giá, badge sale/new, nút wishlist placeholder), hero trang chủ, section bộ sưu tập nổi bật, layout header/footer mới.
- Non-functional: mobile-first, không CLS khi load ảnh, tái sử dụng `@medusajs/ui` + Tailwind; thẩm mỹ **tối giản editorial cao cấp kiểu O Lingerie** (nền sáng kem/trắng, chữ đen, accent trung tính).

## Architecture
- Định nghĩa design tokens trong `tailwind.config.js` (palette trung tính + accent, font, radius, spacing).
- Component dùng chung đặt trong `modules/common/components` và `modules/layout`.
- Product card là component tái sử dụng cho listing, related, wishlist, recently viewed → thiết kế 1 lần, dùng nhiều nơi (DRY).

## Related Code Files
- Modify: `apps/storefront/tailwind.config.js` (tokens, font, màu)
- Modify: `apps/storefront/src/styles/globals.css` (base typography, CSS vars)
- Modify: `apps/storefront/src/modules/layout/templates/nav/index.tsx` (header shell mới)
- Modify: `apps/storefront/src/modules/layout/templates/footer/index.tsx`
- Modify/Create: `apps/storefront/src/modules/products/components/product-preview/*` (product card mới)
- Modify: `apps/storefront/src/modules/home/components/*` (hero, featured sections)
- Modify: `apps/storefront/src/app/[countryCode]/(main)/page.tsx` (bố cục trang chủ)

## Implementation Steps
1. Chốt design direction (palette trung tính + 1 accent, font display + body, scale spacing/radius) và ghi vào `tailwind.config.js`.
2. Cập nhật `globals.css`: reset typography, heading scale, container widths.
3. Thiết kế lại **product card**: ảnh 3:4, hover đổi ảnh thứ 2, tên + giá (VND-ready), badge NEW/SALE, slot nút wishlist (nối ở Phase 4).
4. Redesign **header**: logo, khu vực nav (chỗ cho mega-menu Phase 2), icon search/account/wishlist/cart, sticky on scroll.
5. Redesign **footer**: cột liên kết, newsletter placeholder, thông tin cửa hàng.
6. Trang chủ: hero full-width, section "Bộ sưu tập nổi bật" + "Sản phẩm mới" dùng product card, banner lookbook tĩnh.
7. Chuẩn hoá skeleton loading cho card/section (`modules/skeletons`).

## Success Criteria
- [ ] Design tokens tập trung ở `tailwind.config.js`, không hardcode màu rải rác
- [ ] Product card mới dùng lại được ở ≥3 nơi (listing, related, home)
- [ ] Trang chủ + header + footer responsive, không CLS khi ảnh load
- [ ] `npm run build --prefix apps/storefront` pass

## Risk Assessment
- Thay đổi header/card ảnh hưởng nhiều trang → giữ props tương thích, đổi dần. Mitigation: refactor product card trước, verify các trang listing hiện có vẫn render.
