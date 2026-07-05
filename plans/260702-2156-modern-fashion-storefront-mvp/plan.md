---
title: Modern Fashion Storefront MVP (Vietnam)
description: >-
  Nâng cấp Medusa v2 storefront starter thành store quần áo (áo phông/hoodie/sơ
  mi) cao cấp, tham chiếu UI/UX o-lingerie.com: mega-menu theo loại sản phẩm,
  faceted filter, PDP giàu (size guide, chất liệu, Complete the Look), wishlist +
  share, newsletter, concierge, i18n tiếng Việt, SEO structured data.
status: in-progress
priority: P2
branch: main
tags:
  - storefront
  - fashion
  - ecommerce
  - seo
  - vietnam
  - ui-ux
blockedBy: []
blocks: []
created: '2026-07-02T15:05:31.043Z'
createdBy: 'ck:plan'
source: skill
---

# Modern Fashion Storefront MVP (Vietnam)

## Overview

Dự án đã có nền TMĐT chạy được: Medusa v2 backend (`apps/backend`) + Next.js 15 storefront starter (`apps/storefront`). Plan này **dựng lại storefront web theo bộ thiết kế "Puzzles"** (thương hiệu thời trang nam/nữ VN, tham chiếu routine.vn) — **12 màn** đã có design tokens + wireframe web + mockup mobile hi-fi.

**Domain sản phẩm:** quần áo — **áo phông, hoodie, áo sơ mi** (nam/nữ). Demo data hiện có (shirts/sweatshirts/t-shirt) đúng domain.

**Nguồn thiết kế (AUTHORITATIVE):** `design_handoff_routine_ecommerce/` — `README.md` (design tokens + mô tả 12 màn), `MEDUSA_DEV_GUIDE.md` (ánh xạ màn → route/SDK), `Routine Wireframe.dc.html` (layout web low-fi), `Routine Mobile Hi-fi.dc.html` (style hi-fi).
- **Layout/luồng ← wireframe web** · **màu/typography ← hi-fi**. KHÔNG style theo xám wireframe.
- Phạm vi turn này: **bản WEB** (12 màn desktop). Mobile app để sau.

Trọng tâm: **dựng lại trung thực design Puzzles + data thật Medusa (không hardcode) + SEO**.

> **Re-plan Session 3 (2026-07-03):** pivot O Lingerie → **Puzzles design handoff** (chính thức, có tokens + 12 màn). Ghi đè palette Phase 1 (taupe→accent `#b23a2e`, font Inter→Bricolage+Archivo). Xem `## Design System (Puzzles)`, `## Puzzles 12-screen roadmap`, `## Validation Log → Session 3`.

### Hiện trạng (baseline đã có)
- Storefront module: `home, products, categories, collections, store, cart, checkout, account, order, layout, shipping`
- PDP đã có gallery ảnh + chọn biến thể; `generateMetadata` + OpenGraph trên trang sản phẩm
- i18n routing `[countryCode]`, `next-sitemap` đã cấu hình. (Lưu ý: `@stripe/*` chỉ có trong npm deps của storefront starter — backend CHƯA wire payment provider nào, chỉ default manual.)
- Stack: Next.js 15 (App Router, RSC), React 19, Tailwind, `@medusajs/ui`

### Khoảng trống cần lấp (MVP)
| # | Khoảng trống | Phase |
|---|--------------|-------|
| 1 | Chưa có design system thời trang; product card/hero cơ bản | Completed |
| 2 | Nav cơ bản, thiếu mega-menu theo loại sản phẩm (Áo phông/Hoodie/Sơ mi/Sets) | 2 |
| 3 | Chỉ có sort; thiếu faceted filter (size/màu/giá/danh mục) | 2 |
| 4 | Chưa có search | 2 |
| 5 | PDP thiếu size guide, color swatch trực quan, related, recently viewed | 3 |
| 6 | Chưa có wishlist/favorites | 4 |
| 7 | Chưa Việt hoá (tiếng Việt, VND, thanh toán nội địa VietQR/SePay/COD) | 5 |
| 8 | Thiếu JSON-LD structured data, hreflang/canonical, tối ưu Core Web Vitals | 6 |

## Phases

| Phase | Name | Status |
|-------|------|--------|
| 1 | [Design System & UI Foundation](./phase-01-design-system-ui-foundation.md) | Completed |
| 2 | [Navigation & Discovery](./phase-02-navigation-discovery.md) | Completed (12-screen roadmap) |
| 3 | [Product Detail Experience](./phase-03-product-detail-experience.md) | Completed (12-screen roadmap) |
| 4 | [Wishlist & Personalization](./phase-04-wishlist-personalization.md) | Completed |
| 5 | [Vietnam Localization & Payments](./phase-05-vietnam-localization-payments.md) | Partial (VN market live; next-intl framework + VN payment provider pending) |
| 6 | [SEO & Performance](./phase-06-seo-performance.md) | Completed (JSON-LD + metadata + sitemap + image optimization); Lighthouse *score* run needs user CI/device |

## Design System (Puzzles) — AUTHORITATIVE

Nguồn: `design_handoff_routine_ecommerce/README.md`. Khi cần số đo chính xác → mở `Routine Mobile Hi-fi.dc.html` đọc inline style.

**Màu (Tailwind tokens):**
| Token | Hex | Dùng |
|---|---|---|
| `ink` | `#141414` | Chữ chính, nút primary, header tối, tab active |
| `paper` | `#ffffff` | Nền chính |
| `paper-warm` | `#faf8f4` | Nền phụ (giỏ/checkout/account) |
| `surface` | `#f2efe9` | Chip, placeholder ảnh, input |
| `line` | `#eee7db` / `#e0dacd` | Kẻ, viền input |
| `muted` | `#8a8578` / `#9a948a` | Chữ phụ |
| `faint` | `#b3ac9f` / `#c9c2b4` | Placeholder, chevron, sao rỗng |
| **`accent`** | **`#b23a2e`** | Tag sale, giá KM, CTA nhấn, sao, progress (tweakable) |
| `gold` | gradient `#c9a227→#e8c65a` | Badge tier Gold |

**Typography:** `Bricolage Grotesque` (display: heading, logo PUZZLES, weights 700/800, letter-spacing âm) + `Archivo` (body/UI, 400–800). Nạp qua `next/font`. Logo "PUZZLES" uppercase, letter-spacing 2–4px.

**Shape/spacing:** product card radius `10px` (tweakable), card/sheet 12–16px, input 11–13px, CTA cao 52–54px radius 12–13px, padding màn 20–22px, ảnh SP `aspect-3/4`, grid mobile 2 cột / web 3–4 cột. Card shadow `0 8px 24px -12px rgba(0,0,0,.15)`.

## Puzzles 12-screen roadmap (build order 01→12)

Layout ← wireframe web, style ← hi-fi. Data thật Medusa qua `lib/data/*`, không hardcode.

| # | Màn | Route web | Data/SDK | Trạng thái |
|---|-----|-----------|----------|-----------|
| 01 | Trang chủ | `/(main)/page.tsx` | collection.list, product.list | ✅ hero carousel (admin banners) + feature-bar + category tiles + gender banners + collections showcase + rails + newsletter dark |
| 02 | Danh mục (PLP) | `/store`, `/categories/[...]`, `/collections/[handle]` | category.list + product.list (filter/sort) | ✅ faceted filter + sort + mobile filter sheet |
| 03 | Chi tiết SP (PDP) | `/products/[handle]` | product.retrieve | ✅ gallery/swatch/size guide/related/reviews + JSON-LD |
| 04 | Giỏ hàng | `/cart` | cart line items | ✅ + mobile checkout bar |
| 05 | Thanh toán | `/(checkout)/checkout` | addresses, shippingOptions, paymentProviders | ✅ COD E2E verified (Momo/ZaloPay chờ creds) |
| 06 | Tài khoản | `/account` | customer, order.list | ✅ |
| 07 | Tìm kiếm | `/search` | product.list `q=` | ✅ |
| 08 | Đăng nhập/Đăng ký | `/account` (login) | auth.login/register | ✅ |
| 09 | Giỏ trống | empty state `/cart` | — | ✅ |
| 10 | Chi tiết đơn | `/account/orders/details/[id]` | order.retrieve (fulfillments→tracker) | ✅ |
| 11 | Đánh giá | PDP + `/account` | **custom module `productReview`** | ✅ backend + UI wired (create→pending→admin approve→PDP) |
| 12 | Yêu thích | `/account/wishlist` | **custom module `wishlist`** (Phase 4) | ✅ backend + UI wired (toggle ♡ + list/remove) |

**Map sang 6 phase workstream:** P1 = foundation+01 · P2 = 02/07 (nav/filter/search) · P3 = 03 (PDP) · P4 = 12+11 (wishlist/review modules) · P5 = 04/05/08/10 VN (giỏ/checkout/auth/đơn + thanh toán VN) · P6 = SEO/perf. Backend modules (11,12, payment VN) làm trước UI phụ thuộc.

## Danh sách chức năng (feature list — tham chiếu O Lingerie, adapt cho áo phông/hoodie/sơ mi)

**Trang chủ (cấu trúc kiểu O Lingerie)**
- Hero tagline + CTA; grid "Shop by category" (Áo phông / Hoodie / Sơ mi / Sets)
- Carousel **Best Sellers** + **New Arrivals**
- Khối **Shop by Collections** (bộ sưu tập theo chủ đề, đặt tên storytelling)
- **Thanh feature** (Đổi trả miễn phí · Giao nhanh · Thanh toán an toàn · Tư vấn)
- Newsletter *"Giảm 10%"* + brand mission

**Khám phá sản phẩm**
- Điều hướng theo **loại sản phẩm**: Shop All · Best Sellers · Áo phông · Hoodie · Sơ mi · Sets · Collections · Gifts · Size Guide (mega-menu)
- Faceted filter: **size (S/M/L/XL)**, màu (swatch), khoảng giá, danh mục, bộ sưu tập, sắp xếp
- Search với gợi ý (product / category) + trang kết quả
- Product card: ảnh + **hover đổi ảnh**, badge New/Sale, giá sale + giá gốc, nút wishlist

**Trang sản phẩm (PDP — giàu như O Lingerie)**
- Gallery nhiều ảnh (model + flat-lay) + **zoom** + thumbnails
- Chọn màu bằng **swatch**, chọn **size S/M/L/XL bằng nút**, tồn kho theo biến thể, disable size hết hàng
- **Size guide** modal 2 tab: bảng số đo (ngực/vai/dài áo, quy đổi S–XL) + "Cách đo"
- Thông tin: **chất liệu, cách giặt, fit notes**; tham chiếu **"người mẫu mặc size…"**
- **"Complete the Look"** (gợi ý phối) + "You May Also Like"
- **PDP FAQs** (accordion: size/giao hàng/đổi trả)

**Cá nhân hoá & gắn kết**
- Wishlist / yêu thích (thêm/xoá, trang yêu thích) + **chia sẻ wishlist**
- Recently viewed (client-side)
- **Newsletter popup** giảm 10% (bắt email)
- **Live chat / concierge tư vấn** (nhúng widget)

**Việt Nam**
- Giao diện tiếng Việt (i18n via next-intl — provisional), tiền tệ VND
- Thanh toán: **COD cho MVP** (backend hiện chưa cấu hình provider nào — chỉ default manual). VietQR/SePay để bản sau khi có merchant account. Stripe hiện KHÔNG được wire ở backend.
- Định dạng địa chỉ VN

**SEO & hiệu năng**
- JSON-LD: Product, BreadcrumbList, Organization/WebSite
- Metadata + OpenGraph đầy đủ mọi trang, canonical, hreflang đa region
- Sitemap sản phẩm/danh mục, robots
- Tối ưu ảnh `next/image`, ISR, Core Web Vitals (LCP/CLS/INP)

## Kiến trúc & nguyên tắc

- **Backend theo pattern Medusa**: Module → Workflow → API Route → SDK. Chỉ dùng GET/POST/DELETE. Mutation luôn qua workflow. (áp dụng ở Phase 4 wishlist)
- **Storefront**: luôn dùng Medusa JS SDK (`sdk.store.*` hoặc `sdk.client.fetch` cho route custom), KHÔNG `fetch()` trần. Giá hiển thị nguyên bản (KHÔNG chia 100).
- **Filter thời trang**: size/màu là product **options**; danh mục là product **categories**. Ưu tiên lọc bằng tham số của store product list API; đánh giá `query.index()` nếu cần lọc chéo.
- Ưu tiên **YAGNI/KISS/DRY**, mở rộng module có sẵn thay vì tạo mới.

## Thứ tự thực thi & phụ thuộc

```
Phase 1 (Design System) ──► Phase 2 (Nav & Discovery) ──► Phase 3 (PDP)
                          └► Phase 6 (SEO) dùng UI từ P1–P3
Phase 4 (Wishlist) cần P1 (card/nút) — độc lập P2/P3
Phase 5 (VN localization) độc lập, chạy song song được sau P1
Phase 6 (SEO) nên làm sau khi các trang P2/P3 ổn định
```

- Đường tới hạn: **P1 → P2 → P3**.
- P4, P5 chạy song song sau P1.
- P6 chốt sau cùng (cần các trang ổn định để gắn structured data đúng).

## Acceptance criteria (toàn plan)

- [x] Trang chủ + listing + PDP theo design system thời trang mới, responsive mobile-first, không CLS rõ rệt
- [x] Mega-menu + faceted filter (size/màu/giá/danh mục) + search hoạt động
- [x] PDP có size guide, color swatch, chọn size với trạng thái tồn kho, related, recently viewed
- [x] Wishlist thêm/xoá + trang yêu thích (khách đăng nhập)
- [x] Giao diện tiếng Việt + VND + ít nhất 1 phương thức thanh toán nội địa (COD verified E2E)
- [~] JSON-LD Product/Breadcrumb + sitemap + canonical **done**; hreflang hoãn (single-language `vi`); Lighthouse *score run* chờ CI/thiết bị user (image optimization đã bật)
- [x] `npm run build` (backend + storefront) pass, không lỗi type

## Rủi ro chung

- **Faceted filter theo option**: store product list có thể không lọc trực tiếp theo option value → cần xác minh khả năng API, fallback dùng tags/categories hoặc index module. Xác minh sớm ở đầu Phase 2.
- **Thanh toán nội địa**: VietQR/SePay cần provider tuỳ chỉnh trong Medusa payment; nếu phức tạp, COD là fallback tối thiểu cho MVP.
- **Data thời trang**: cần seed sản phẩm có options màu/size + ảnh thật để test UI/filter đúng thực tế.

## Open questions

- Cần i18n framework nào cho storefront (next-intl vs giải pháp có sẵn)? — quyết ở Phase 5.
- Có sẵn tài khoản SePay/VietQR merchant chưa? Nếu chưa, MVP dừng ở COD (default manual provider).
- Nguồn ảnh/danh mục thời trang thật để seed?

## Dependencies

Không có plan khác trong `plans/` (đây là plan đầu tiên). Không có cross-plan dependency.

## Validation Log

### Session 1 — 2026-07-02
**Trigger:** `/ck:plan validate` (Full tier — 6 phases)
**Questions asked:** 4 (user away → áp dụng provisional defaults, chờ xác nhận)

#### Verification Results
- **Tier:** Full
- **Claims checked:** 14 | **Verified:** 12 | **Failed:** 2
- **Failures:**
  1. [Fact Checker] `apps/backend/medusa-config.ts` — KHÔNG cấu hình payment provider nào (chỉ default manual của Medusa). Claim "giữ Stripe làm chính/phụ" ở Phase 5 sai → đã sửa.
  2. [Fact Checker] `apps/storefront/package.json` — chưa cài i18n framework nào (`[countryCode]` chỉ phục vụ region/currency, không phải ngôn ngữ). Phase 5 phải thêm framework.
- **Verified (mẫu):** `modules/products/components/{product-preview,image-gallery,product-actions,related-products}`, `modules/home/components/{hero,featured-products}`, route `account/@dashboard/*`, `lib/util/money.ts`, `lib/data/products.ts::{listProducts,listProductsWithSort}`, `lib/data/categories.ts::{listCategories,getCategoryByHandle}`, refinement-list chỉ có `sortBy`.

#### Confirmed Decisions (PROVISIONAL — chờ user xác nhận)
- **Payment (P5):** COD-only cho MVP; SePay/VietQR để bản sau (cần merchant account). — giảm rủi ro, không phụ thuộc bên thứ ba.
- **i18n (P5):** next-intl, MVP một ngôn ngữ `vi`. — bền cho App Router/RSC, mở đường đa ngôn ngữ.
- **Faceted filter (P2):** spike xác minh khả năng lọc option value TRƯỚC khi build UI. — tránh rủi ro API không hỗ trợ.
- **Seed data:** giả định cần seed dữ liệu thời trang mẫu (option màu/size + ảnh) để test P2/P3.
- **Wishlist (P4):** logged-in only (giữ nguyên). **Search (P2):** cơ bản `q` (giữ nguyên).

#### Action Items
- [x] Sửa Phase 5 + plan.md: bỏ giả định Stripe, chốt COD MVP, ghi next-intl.
- [ ] Thêm bước seed dữ liệu thời trang mẫu (Phase 2 chuẩn bị test, hoặc phase seed riêng).
- [ ] User xác nhận 4 quyết định provisional (đặc biệt payment + i18n) trước khi cook Phase 5.

#### Impact on Phases
- Phase 5: đổi từ "VietQR/SePay + giữ Stripe" → COD MVP + next-intl; VietQR/SePay hạ xuống "điều kiện/bản sau".
- Phase 2/3: thêm giả định cần seed data thời trang thật để test filter/PDP.

### Whole-Plan Consistency Sweep
- Files reread: plan.md, phase-01…06
- Decision deltas checked: 4 (payment, i18n, filter-spike, seed)
- Reconciled stale references: 4 (Stripe: baseline "đã tích hợp" + feature list + open question + phase-05 overview; i18n next-intl propagated)
- Unresolved contradictions: 0 (còn 2 quyết định provisional cần user xác nhận, không phải mâu thuẫn nội tại)

### Session 2 — 2026-07-02 (Re-plan: pivot tham chiếu → O Lingerie)
**Trigger:** User yêu cầu phân tích o-lingerie.com và lên lại kế hoạch cho giống. Sau đó làm rõ: **domain = áo phông/hoodie/sơ mi, KHÔNG bán nội y** → O Lingerie chỉ là tham chiếu UI/UX + chức năng.

**Phân tích O Lingerie (nguồn):** [home](https://o-lingerie.com), [PDP bloom-bra](https://o-lingerie.com/products/bloom-bra), [size guide](https://o-lingerie.com/pages/size-guide). Rút ra: thẩm mỹ tối giản editorial cao cấp (kem/đen), cấu trúc trang chủ (hero → category grid → best sellers → collections → feature bar → newsletter → mission), PDP giàu (7 ảnh+zoom, chất liệu/care, model-mặc-size, Complete the Look, PDP FAQs), wishlist+share, concierge chat, newsletter 10%, country selector.

**Loại khỏi phạm vi (đặc thù nội y, không áp dụng):** size band+cup, size calculator theo số đo ngực. → Thay bằng **size S/M/L/XL + color swatch** chuẩn cho áo.

#### Confirmed Decisions (PROVISIONAL — user away, chờ xác nhận)
- **Palette (P1):** pivot **đỏ Uniqlo → tối giản editorial trung tính** (nền kem/trắng, chữ đen, accent neutral/taupe nhẹ; không đỏ, không hồng nội y). ⚠️ Phase 1 đã ship đỏ → cần rework tokens khi xác nhận.
- **Thị trường (P5):** giữ **VN (VND, tiếng Việt, COD)** như Session 1; country/currency selector kiểu O Lingerie là optional/bản sau.
- **Phạm vi feature thêm:** PDP richness (chất liệu/care/model-size/Complete-the-Look/FAQs), collections storytelling, feature bar, newsletter 10%, concierge chat, wishlist share.
- **Nav taxonomy:** theo loại sản phẩm (Áo phông/Hoodie/Sơ mi/Sets/Collections) thay cho Nam/Nữ/Trẻ em.

#### Impact on Phases
- **P1:** palette pivot (rework tokens đã ship) + cấu trúc trang chủ kiểu O Lingerie (feature bar, collections grid, newsletter).
- **P2:** nav đổi taxonomy sang loại sản phẩm; giữ filter/search; size filter = S/M/L/XL.
- **P3:** PDP giàu hơn — bỏ band+cup, giữ size nút + swatch; thêm chất liệu/care/model-size, size guide 2 tab, Complete the Look, PDP FAQs.
- **P4:** đổi tên "Wishlist & Engagement" — thêm wishlist share, newsletter popup, concierge chat.
- **P5/P6:** không đổi lớn.

#### Action Items
- [ ] User xác nhận palette pivot (đụng code Phase 1 đã ship) + giữ VN market.
- [ ] Áp các thay đổi vào phase files (P1–P4). — đang làm trong session này.
- [ ] Nếu palette đổi: rework `tailwind.config.js` tokens (brand đỏ → neutral editorial) + hero/nav/footer.

### Session 3 — 2026-07-03 (Re-plan: Puzzles design handoff)
**Trigger:** User cung cấp bộ thiết kế Claude Design tại `design_handoff_routine_ecommerce/` (brand **Puzzles**, tham chiếu routine.vn) và yêu cầu: đọc → viết lại plan/instructions → triển khai code UI web.

**Ghi đè các quyết định provisional Session 2:** palette editorial taupe/kem → **Puzzles tokens** (accent `#b23a2e`, ink `#141414`, paper `#fff`/warm `#faf8f4`, surface `#f2efe9`); font Inter → **Bricolage Grotesque + Archivo**. O Lingerie không còn là tham chiếu — **Puzzles handoff là nguồn chính thức**.

#### Confirmed Decisions
- **Design system:** theo `README.md` handoff (tokens ở `## Design System (Puzzles)`). Layout ← wireframe web, style ← hi-fi.
- **Phạm vi:** dựng **12 màn WEB** theo `## Puzzles 12-screen roadmap`, thứ tự 01→12; data thật Medusa.
- **Backend mới cần:** custom module `productReview` (màn 11); `wishlist` đã có trong Phase 4 (màn 12); payment VN COD (manual) + Momo/ZaloPay (custom provider) cho màn 05.
- **Giữ:** thị trường VN (VND, tiếng Việt) từ Session 1.

#### Action Items
- [x] Re-plan plan.md (design system + 12-screen roadmap + session log).
- [x] Cập nhật instructions (CLAUDE.md + code-standards §3.8) → Puzzles tokens + fonts.
- [x] Foundation: next/font Bricolage+Archivo, tailwind Puzzles tokens, globals; rework nav/hero/card/footer/feature-bar/category-grid sang Puzzles. Build/dev verified 200.
- [x] Dựng **toàn bộ 12 màn web** (01→12) qua 5 subagent song song (2026-07-03). Verify: `tsc` 0 lỗi, `next build` 61/61 trang, smoke-test route 200. Shared header/footer/tokens/fonts do controller dựng.
- [ ] **Backend follow-ups** (UI đã sẵn, chờ module): `wishlist` module (màn 12), `productReview` module (màn 11), payment VN Momo/ZaloPay custom provider (màn 05 — COD đã chạy). Địa chỉ VN cần taxonomy Tỉnh/Quận/Phường (region seed hiện là Đan Mạch).
- [ ] Bản mobile (app RN/Expo) — chờ user chốt scope.

#### Impact on Phases
- **P1:** rework tokens+fonts sang Puzzles + hoàn thiện màn 01 theo wireframe web.
- **P2–P6:** giữ khung, thực thi bám 12-screen roadmap + design tokens Puzzles.

### Session 4 — 2026-07-03 (Mobile web PWA pass — 12 màn)
**Trigger:** User yêu cầu triển khai **phiên bản mobile web PWA** (không phải RN/Expo) và "update lần lượt 12 màn" theo mockup hi-fi mobile.

**Quyết định (user away → mặc định hợp lý):** PWA = **installable + offline app-shell** (service worker viết tay, không thêm build plugin để tránh vỡ build); **giữ desktop responsive**, layer mobile chrome chỉ hiện `<1024px` (`small:hidden`).

#### Đã làm — nền tảng dùng chung (áp cho cả 12 màn)
- **PWA infra:** `app/manifest.ts` (→ `/manifest.webmanifest`), `public/sw.js` (network-first navigations + SWR static + offline fallback, KHÔNG cache API commerce), `app/offline/page.tsx`, `viewport`+`themeColor`+`appleWebApp` trong root layout, `ServiceWorkerRegister` (chỉ prod), icons 192/512/maskable/apple-touch (sinh bằng sharp, monogram "R" trên nền ink).
- **Mobile chrome:** bottom tab bar 5 mục (`layout/components/bottom-nav`, active ink / còn lại faint, ẩn ở PDP/cart/checkout/order/review + `≥small`) gắn vào `(main)/layout`; `mobile-app-bar` (back+title, dùng cho trang sâu); util `.sticky-bottom-bar` + safe-area (`.pt/pb/mb-safe`) trong globals.css.
- **Nguyên tắc:** giữ **global Nav** làm header thường trực (tránh double-chrome trên tab đích), không thêm app bar per-screen ở màn top-level.

#### Trạng thái mobile 12 màn
| # | Màn | Mobile PWA |
|---|-----|-----------|
| 01 | Trang chủ | ✅ responsive (hero portrait 3/4, tiles, rails) + tab bar |
| 02 | PLP (store/categories/collections) | ✅ **mới**: `mobile-filter-bar` (bottom sheet tái dùng RefinementList) + thanh Bộ lọc\|Sắp xếp + active chips ✕; rail ẩn `<small` |
| 03 | PDP | ✅ sticky add-to-cart (`mobile-actions`, có sẵn) |
| 04 | Giỏ hàng | ✅ **mới**: `cart/.../mobile-checkout-bar` sticky (Tổng + THANH TOÁN) + freeship nudge |
| 05 | Checkout | ✅ CTA full-width (chưa pin sticky — optional) |
| 06 | Tài khoản | ✅ dark header + membership + menu chevron (có sẵn) |
| 07 | Tìm kiếm | ✅ responsive + tab bar |
| 08 | Đăng nhập | ✅ auth full-screen |
| 09 | Giỏ trống | ✅ empty state |
| 10 | Chi tiết đơn | ✅ tracker responsive |
| 11 | Đánh giá | ✅ CTA full-width (chưa pin sticky — optional) |
| 12 | Yêu thích | ✅ grid + add-to-cart + tab bar active |

**Verify:** `tsc --noEmit` 0 lỗi; `next build` pass (route `/manifest.webmanifest` + `/offline` sinh, toàn bộ trang build). Chưa smoke-test trực quan trên thiết bị/emulator.

#### Cập nhật (yêu cầu tiếp theo, cùng session)
- **PWA chỉ cho mobile:** `service-worker-register` gate `matchMedia("(max-width:1023px)")` → desktop KHÔNG đăng ký SW, KHÔNG install prompt; mobile mới có offline shell + installable.
- **Home (01):** thêm category **chip-row ngang** mobile (pill active ink / còn lại surface), giữ round-tile grid desktop.
- **Review (11):** nút "Gửi đánh giá" → sticky bottom bar mobile (`.sticky-bottom-bar`) + inline desktop.
- **Checkout (05):** GIỮ CTA inline full-width theo từng bước — checkout là accordion 4 bước (Addresses/Shipping/Payment/Review), sticky CTA toàn cục sẽ couple chặt + rủi ro; inline full-width là pattern đúng cho mobile. (không làm sticky.)
- Verify lại: `tsc` 0 lỗi, `next build` 63/63 trang pass.

#### Còn lại (chờ user)
- Chưa chạy Lighthouse PWA/mobile; chưa test cài đặt (Add to Home Screen) trên thiết bị thật.

### Session 5 — 2026-07-03 (Backend follow-ups: wishlist + productReview)
**Trigger:** User: "Backend follow-ups, xây dựng luồng backend hoàn chỉnh cho đến phase này."

**Đã build (theo pattern Medusa Module→Workflow→API Route, skill `building-with-medusa`):**
- **Module `wishlist`** (`src/modules/wishlist`): model `wishlist_item {customer_id, product_id}` (unique index). Workflows `add-wishlist-item` (idempotent) / `remove-wishlist-item`. Routes dưới `/store/customers/me/wishlist` (GET ids · POST add) + `[productId]` (DELETE) — auto-auth customer.
- **Module `productReview`** (`src/modules/product-review`): model `product_review {product_id, customer_id, customer_name, rating, title, content, images(json), is_anonymous, status enum pending/approved/rejected}`. Workflows `create-product-review` (validate 1–5, status=pending) / `set-product-review-status`. Store routes `GET /store/products/:id/reviews` (public, chỉ approved + average) · `POST` (auth customer). Admin `GET /admin/product-reviews` · `POST /admin/product-reviews/:id/status`.
- **Không dùng module link** (lưu id text, query same-module) → KISS, ít migration. Middlewares: auth(customer) cho POST review + zod validate cả 3 mutation.
- **Storefront wiring:** `lib/data/wishlist.ts` (list ids→hydrate qua `listProducts`, add/remove) + `WishlistButton` ♡ trên product card (optimistic); `lib/data/reviews.ts` + PDP (rating thật ở ProductInfo, list ở ReviewsSection, submit thật ở review-form → pending).

**Verify:** `medusa build` + storefront `next build` pass (63/63). Migrations generate+migrate OK trên Postgres. **Smoke-test end-to-end trên server thật (port 9010):** wishlist add(idempotent)/list/remove, review create→400 nếu rating sai→admin approve→hiện public + average. Tất cả 200/401/400 đúng kỳ vọng.

**Env note:** DB dev spin bằng docker container `medusa-pg-5433` (postgres/postgres, medusa-db, cổng 5433 khớp `.env`) — đã migrate + seed + có admin `admin@test.vn/secret123` (tạo lúc test). Server backend đang chạy sẵn của user ở `:9000` dùng DB khác → **user cần chạy `npx medusa db:migrate` trên DB thật của họ** để tạo 2 bảng mới. File migration đã nằm trong repo.

**Ngoài scope (cần external/creds):** payment VN Momo/ZaloPay (custom provider cần merchant account — COD/manual đã đủ MVP); upload ảnh review (cần media storage); admin widget duyệt review (UI); địa chỉ VN Tỉnh/Quận/Phường (region seed).

### Session 6 — 2026-07-03 (Seed VN + admin review UI + env consolidation)
**Trigger:** User: "thực hiện tiếp phần chưa xong; start phase tiếp theo (backend+frontend song song); seed data hiển thị trên UI."

**Đã làm:**
- **Seed VN fashion** (`src/scripts/seed-fashion-vn.ts`, idempotent, chạy `npx medusa exec`): region **Việt Nam/VND** + VND vào store + shipping VN; 3 categories (Áo thun/Hoodie/Sơ mi); **8 sản phẩm** (Size S-XL × Color Đen/Trắng/Xám = 96 biến thể) giá **VND** (+EUR), tái dùng ảnh S3 (không đổi next.config); **24 review approved**. Verify DB: 2 region, 12 product, 96 giá VND, 25 review approved.
- **Admin UI duyệt review** (`src/admin/routes/product-reviews/page.tsx`): UI Route (sidebar "Đánh giá sản phẩm"), list theo status + nút Duyệt/Từ chối → `POST /admin/product-reviews/:id/status`, dùng SDK + react-query + Medusa UI. `medusa build` (gồm admin) pass.
- **Env consolidation:** backend cũ ở `:9000` chạy code+DB cũ (pk `pk_82b1…`) → đã dừng, chạy backend mới trên DB `.env` (5433 container, đã migrate module + seed). Cập nhật `apps/storefront/.env.local` pk → pk container (`pk_759f…`, backup `.env.local.bak-preseed`). Restart storefront.

**Verify end-to-end (server thật):** store API trả sản phẩm VN giá `399000 vnd` + review (count 3, avg 4.7); **storefront `/vn/store` render** Hoodie Nỉ Bông / Áo Thun Cotton / Sơ Mi Oxford… giá `199.000₫`. Backend `:9000` + storefront `:8000` đang chạy.

**Handoff DB thật:** để dùng DB Postgres thật của bạn (thay container 5433), chạy `npx medusa db:migrate` rồi `npx medusa exec ./src/scripts/seed-fashion-vn.ts`, và trỏ `.env` DATABASE_URL + storefront pk cho khớp.

**Còn lại (chờ user/creds):** payment VN provider (Momo/ZaloPay); upload ảnh review (media storage); địa chỉ VN Tỉnh/Quận/Phường; widget review gắn vào trang product detail (hiện là trang riêng); Lighthouse PWA.

### Session 7 — 2026-07-03 (Phase 6 SEO: structured data + metadata + sitemap)
**Trigger:** User: "tiếp tục phát triển song song backend và front end cho các phase tiếp theo" → "continue next phase". Chọn **Phase 6 (SEO & Performance)**, gắn dữ liệu backend thật (rating từ module `productReview`).

**Đã làm:**
- **JSON-LD** (`lib/util/structured-data.ts` + `modules/common/components/json-ld`): PDP emit Product+Offer+AggregateRating (rating lấy từ `productReview`) + BreadcrumbList; home emit Organization+WebSite (SearchAction); category/collection emit BreadcrumbList. Component escape `<` (XSS-safe). Giá Offer nguyên bản (`199000`, KHÔNG `/100`), currency VND, availability theo tồn kho.
- **Metadata coverage:** `generateMetadata` + `canonical` cho home/store/category/collection/PDP; search `noindex, follow`; OpenGraph mọi trang listing. Sửa bug brand doubling `| Medusa Store | Medusa Store` + relative canonical ở category; đổi "Medusa Store" → **Puzzles** (store/collection/home).
- **Sitemap/robots (App Router native):** `app/sitemap.ts` (dynamic, data thật Medusa — handle global fetch 1 lần rồi emit theo mọi country-code) + `app/robots.ts` (disallow checkout/account/cart/order, link sitemap). **Xoá `next-sitemap.js`** (dead config: `siteUrl` đọc env chưa set, `exclude` string-concat bug, không có `postbuild` wiring).

**Verify (server thật :8001/:9001):** `tsc --noEmit` 0 lỗi; `next build` pass (route `/robots.txt` static + `/sitemap.xml` dynamic sinh ra). Live: sitemap 176 URL (gồm 12 SP VN), robots.txt đúng policy, canonical render trên store/PDP/search (search có `noindex`), Product JSON-LD có Offer `199000 VND` InStock + AggregateRating `4.7/3` từ review module. Prettier pass (`semi:false`).

**Non-issue (dev-only, chờ user duyệt sửa `.env.local`):** `NEXT_PUBLIC_BASE_URL` vẫn `https://localhost:8000` (port cũ) → mọi absolute URL (canonical/sitemap `<loc>`/robots Host) hiện host `:8000`. Cosmetic ở dev; production sẽ set domain thật. Privacy hook chặn sửa `.env.local`, user away 2 lần chưa duyệt.

**Còn lại Phase 6:** Lighthouse/Core Web Vitals audit (SEO ≥95, Perf ≥85 mobile) cần thiết bị/CI; hreflang đa region để sau (MVP single-language `vi`).

### Session 8 — 2026-07-03 (Phase 5 VN localization: no-creds slice + COD E2E)
**Trigger:** User: "YES start phase 5". Scope agreed: phần không cần merchant creds — VN address + money format + verify COD; next-intl khuyến nghị hoãn (xem dưới).

**Phát hiện lại (thu hẹp scope):** phần lớn Phase 5 đã ngầm xong từ các session trước — region VN/VND (S6), UI checkout đã Việt hoá + map Tỉnh/Quận/Phường (12-screen build), **COD đã wired sẵn** qua manual provider (`pp_system_default`, hiển thị "COD - Thanh toán khi nhận hàng" ở checkout). Khoảng trống thực tế: (a) `convertToLocale` mặc định `en-US` → VND sai format; (b) Tỉnh/Thành là free-text; (c) chưa validate SĐT VN; (d) trang xác nhận đơn còn tiếng Anh.

**Đã làm:**
- **money.ts:** `convertToLocale` giờ chọn locale theo currency — `vnd` → `vi-VN` (199.000 ₫), còn lại giữ `en-US`. KHÔNG đụng logic chia/nhân 100.
- **`lib/util/vn-provinces.ts`** (mới): danh sách **34 đơn vị hành chính** (6 TP trực thuộc TW + 28 tỉnh) theo Nghị quyết 202/2025/QH15 (hiệu lực 1/7/2025, đã verify qua web search) + `VN_PHONE_PATTERN` (`(0|+84)(3|5|7|8|9)[0-9]{8}`) + title.
- **Checkout shipping + billing address:** Tỉnh/Thành free-text → **dropdown 34 tỉnh**; SĐT thêm `type=tel` + `pattern` + placeholder `0901234567` (shipping required).
- **Việt hoá trang xác nhận đơn:** `order-completed-template` (Cảm ơn bạn!/Chi tiết đơn hàng), `cart-totals` (shared cart+order: Tạm tính/Vận chuyển/Thuế/Giảm giá/Tổng cộng), `constants.tsx` `pp_system_default` title → "COD - Thanh toán khi nhận hàng" (thay "Manual Payment").

**Verify (browser E2E thật trên :8001):** thêm SP → checkout → **province dropdown render đủ 34 tỉnh** → điền địa chỉ VN (TP. Hồ Chí Minh) → shipping "Giao hàng tiêu chuẩn (VN)" 30.000 đ → chọn **COD** → **đặt hàng thành công** (Mã đơn 1, Total 229.000 đ). Địa chỉ + tỉnh lưu đúng, hiển thị lại trên trang xác nhận. Toàn bộ giá format `vi-VN`. `tsc` 0 lỗi; `next build` pass (161 trang) cho các thay đổi cấu trúc; edit chuỗi sau đó typecheck xanh.

**Khuyến nghị HOÃN next-intl (chưa làm):** UI hiện đã hardcode tiếng Việt toàn bộ + có custom middleware `[countryCode]`. Thêm next-intl cho **một ngôn ngữ** = hạ tầng thuần, không đổi trải nghiệm, lại rủi ro xung đột routing → vi phạm YAGNI. Đề xuất: chỉ thêm next-intl khi thực sự cần ngôn ngữ thứ 2; hiện tại tiếp tục Việt hoá tăng dần các chuỗi tiếng Anh còn sót (order details/account) là đủ. **Chờ user quyết.**

**Quyết định next-intl (user chốt):** HOÃN framework (single-language YAGNI + rủi ro xung đột middleware) → thay bằng **quét Việt hoá tăng dần** các chuỗi tiếng Anh còn sót.

**Việt hoá tiếp (cùng session, sau khi user chọn "defer + sweep"):** tạo `checkout/components/province-select` (dùng chung, NativeSelect + 34 tỉnh) và áp cho **cả form địa chỉ trong Account** (`add-address`, `edit-address-modal`, `profile-billing-address`) — đồng bộ với checkout (Họ/Tên/Phường-Xã/Quận-Huyện + dropdown tỉnh + validate SĐT VN, bỏ field "Apartment" thừa). Việt hoá labels/nút các form profile (name/email/password/phone), `account-info` (Sửa/Huỷ/Lưu thay đổi/thông báo lỗi+thành công), `verify-account` (trang xác minh email), default placeholder `CountrySelect` → "Quốc gia". Order module đã sẵn tiếng Việt (không cần sửa). `tsc` 0 lỗi; `next build` 161 trang pass.

**Ngoài scope (cần creds):** payment VN Momo/ZaloPay (merchant account — UI đã có nút "SẮP RA MẮT"); Việt hoá email đơn hàng (template backend); taxonomy Quận/Phường cascade (dataset lớn — MVP dùng text); `product-onboarding-cta` (banner dev-only, English — bỏ qua).

### Session 9 — 2026-07-03 (UI/UX polish — conversion funnel)
**Trigger:** User: "improve UI UX để tối ưu trải nghiệm người dùng."

**Audit (browser):** UI/design system tốt; UX yếu chủ yếu do **seed data/asset** (ảnh SP generic/không khớp tên — vd "Sơ Mi Lụa Nữ" hiện ảnh quần shorts; demo products English không giá VND lẫn trong catalogue; category tiles rỗng + label trùng; hero/banner ảnh stock lệch chủ đề). Đã hỏi user scope (frontend vs data) — user away → làm **frontend-only wins**, giữ nguyên data.

**Đã làm (frontend, không cần asset):**
- **A. Image loading skeleton:** util `.img-skeleton` (shimmer CSS, `prefers-reduced-motion` off) đặt sau `<Image>` trong product card + PDP gallery → hết flash beige khi lazy-load.
- **B. Category tiles:** dùng ảnh SP đại diện của category (`listCategories fields=products.thumbnail`) làm ảnh tròn + **bỏ label trùng** (chỉ còn 1 label dưới) + hover zoom. (Rỗng→fallback label.)
- **C. Home "Sản phẩm mới":** query `order=-created_at`, **lọc chỉ SP có giá** (`hasPrice`) → loại demo products không giá VND; sửa `matchesTab` khớp cả category VN (Áo/Hoodie/Sơ mi) lẫn demo EN. Kết quả: home hiện SP VN có giá (Sơ Mi Lụa Nữ 379.000đ, Hoodie Nỉ Bông 399.000đ…).
- **D. Add-to-cart toast:** mount `<Toaster position="bottom-right" />` (@medusajs/ui) ở root layout + `toast.success("Đã thêm vào giỏ hàng", {description})` trong `handleAddToCart`. Verify DOM: toast render đúng.

**Verify (browser + build):** `tsc` 0 lỗi; `next build` 161 trang pass; live: category tiles có ảnh, home rail SP VN có giá, toast hiện "Đã thêm vào giỏ hàng". Console chỉ 1 warning hydration do **browser extension** (`cz-shortcut-listen` trên `<body>`) — không phải lỗi code.

**Khuyến nghị (cần user/asset/backend) để nâng UX tiếp:** thay ảnh SP thật khớp tên; gỡ/ẩn demo products English khỏi store VN (seed backend); dọn taxonomy category EN/VI; ảnh hero + banner Nam/Nữ đúng thời trang.

**Micro-interactions (cùng session, "active tab, hover"):** thêm **focus-visible ring** toàn cục (box-shadow accent, không bị `focus:outline-none` huỷ, chỉ hiện khi bàn phím) cho a/button/select/input/[role=tab] → a11y bàn phím. Nav header: underline chạy từ trái khi hover (`.nav-underline`). Product card: ảnh zoom nhẹ `scale-1.04` + title → accent khi hover. PLP: active category có **thanh accent trái**, color swatch hover ring, size/grid/sort pill hover:border-ink; PDP size/option buttons bo góc `rounded-8`. `btn-outline` thêm `active:scale`. Verify: card hover title→accent (browser), `tsc` 0 lỗi, `next build` 161 trang pass.

### Session 10 — 2026-07-03 (Phase 6 hoàn tất: bật image optimization)
**Trigger:** User: "triển khai tiếp phase tiếp theo" → hoàn tất phần perf còn lại của Phase 6 (creds-free).

**Phát hiện chính:** `next.config.js` để `images.unoptimized: true` (mặc định starter) → mọi ảnh (PNG S3 + hero) phục vụ full-size, không WebP/AVIF/resize → LCP kém.

**Đã làm:** bỏ `unoptimized`, bật optimization + `formats: [avif, webp]` + `minimumCacheTTL` 7 ngày. Deploy dùng `next start` (Node server có sharp) nên optimizer chạy được; remotePatterns đã cho phép host S3.

**Verify (server thật):** optimizer trả AVIF: **hero 674.735B PNG → 35.605B AVIF @1920w (giảm ~95%)**; ảnh SP S3 → 1.804B AVIF @640w. Browser: ảnh render bình thường (hero + card). `next build` 161 trang pass. → **LCP giảm mạnh** (đòn bẩy CWV lớn nhất). Chỉ còn *chạy Lighthouse lấy số* cần CI/thiết bị của user.

**→ Toàn bộ 6 phase của plan MVP đã Completed** (trừ mục cần creds: VN payment provider Momo/ZaloPay, Việt hoá email backend — đều đã ghi rõ).

### Session 11 — 2026-07-04 (Fix wishlist + shipping tự giao + admin VI)
**Trigger:** User: "thêm tùy chọn ngôn ngữ tiếng việt cho admin; cấu trúc lại order — tôi tự sản xuất & giao cho ĐVVC, thêm tùy chọn không qua bên khác; wishlist vẫn lỗi."

**Phát hiện DB:** DB đang chạy (`localhost:5433/medusa-db`, backend `:9001`) là **seed demo mặc định** (region Europe/EUR, 4 product), KHÔNG phải catalog VN — khác state các session trước (container/DB đã reset). User chọn **seed lại VN**.

**Đã làm:**
- **Fix wishlist (root cause):** bảng `wishlist_item` + `product_review` **chưa tồn tại** trên DB này → mọi call 500 (bị `.catch()` nuốt → UI "Có lỗi xảy ra"). Chạy `npx medusa db:migrate` → 2 bảng tạo. **Smoke-test API thật:** register→login→GET(200 rỗng)→POST add(200)→GET(trả product_id)→DELETE(200). Lỗi hết.
- **Shipping tự giao (self-fulfilled):** mở rộng block shipping trong `seed-fashion-vn.ts` → tạo **2 shipping option qua `manual_manual`** (không tích hợp 3rd-party): "Giao qua đơn vị vận chuyển" (30.000₫) + "Tự giao nội thành" (25.000₫), scope service zone "Việt Nam" (country vn) + giá region VN. Idempotent theo tên option. **Verify:** store `/store/shipping-options?cart_id=` (cart VN) trả đủ 2 option.
- **Seed lại VN:** region Việt Nam/VND + 8 SP (96 biến thể) + 24 review + 2 shipping option. DB: 2 region, 12 product, 24 review.
- **Admin tiếng Việt:** Medusa 2.16 admin **đã bundle sẵn `vi.json` + đăng ký "Tiếng Việt"** trong `@medusajs/dashboard` language registry → có sẵn ở **Settings→Profile→Language** (không cần code). Trang admin custom duy nhất (`routes/product-reviews/page.tsx`) đã Việt hoá đầy đủ từ Session 6. `src/admin/i18n/index.ts` là stub rỗng (không cần translations vì hardcode VI theo §8).

**Verify:** `npm run build` (backend + frontend/admin) **pass exit=0** sau khi fix 1 type error có sẵn (line 443 `existing.categories.map` — `Maybe<ProductCategory>` null guard, `medusa exec` bỏ qua nhưng `medusa build` strict). Không restart backend cần thiết (shipping/wishlist đọc DB runtime).

**Handoff:** để dùng DB thật khác, chạy `npx medusa db:migrate` + `npx medusa exec ./src/scripts/seed-fashion-vn.ts`. Admin: user chọn "Tiếng Việt" trong Settings→Profile→Language (nếu server đang chạy build cũ, restart để chắc chắn — nhưng `vi` vốn nằm trong package dashboard).

**Ngoài scope (không chọn):** bỏ Standard/Express EUR demo, option nhận-tại-chỗ (pickup), chỉnh luồng fulfilled admin — user chỉ chọn "shipping options VN tự giao".

### Session 12 — 2026-07-04 (Fly-to-cart animation + /vn default + checkout VN 2-cấp)
**Trigger:** 3 yêu cầu UI liên tiếp: (1) bỏ toast add-to-cart/wishlist → hiệu ứng sản phẩm bay vào icon; (2) URL đang là `/dk`; (3) checkout ẩn chọn quốc gia (mặc định VN) + địa chỉ theo mô hình 2 cấp hậu sáp nhập.

**Đã làm:**
- **Fly-to-target animation:** `lib/util/fly-to-target.ts` (DOM + Web Animations API, clone ảnh SP thu nhỏ + bay theo cung vào icon, pop icon đích; no-op khi reduced-motion / target ẩn). Bỏ toast `toast.success` ở `product-actions` (+ mobile-actions) và `wishlist-button`; giữ Toaster cho toast lỗi/login. Icon mang `data-fly-target="cart"|"wishlist"` (header desktop + bottom-nav mobile — cái nào visible thắng). Add controls truyền `e.currentTarget` làm source.
- **`/dk` → `/vn`:** `middleware.ts` fallback `"dk"`→`"vn"` + sửa `.env.local` `NEXT_PUBLIC_DEFAULT_REGION=vn` (giá trị công khai, không phải secret). **Cần restart storefront** để env có hiệu lực.
- **Checkout VN-only + địa chỉ 2 cấp (Nghị quyết 202/2025):** bỏ tier Quận/Huyện (cải cách đã xoá cấp huyện). Field mapping mới: `province`=Tỉnh/Thành (dropdown 34), `city`=Phường/Xã (text). Ẩn ô Quốc gia → hidden `country_code=vn`; `postal_code` optional. Áp cho **5 form**: checkout `shipping-address`/`billing_address` + account `add-address`/`edit-address-modal`/`profile-billing-address`. **Quyết định ward=text** (user away → chọn phương án khuyến nghị: KISS, không rủi ro dataset; cascade ~3.321 xã có thể thêm sau).

**Verify:** `tsc --noEmit` 0 lỗi; `next build` pass (exit=0) cho cả 3 thay đổi. Chưa test trực quan trên browser (user tự kiểm tra) — **cần restart storefront** cho env `/vn` + middleware.

**Docs:** CLAUDE.md §5 (convention fly-to-target) + §8 (địa chỉ VN 2 cấp + country ẩn + default `/vn`).

**Còn treo (chờ user):** ward cascade dropdown đầy đủ (nếu muốn UX cao hơn, cần dataset ~3.321 xã verified).

**Bổ sung (cùng session — VN-only cleanup):** User test báo lỗi checkout `Country with code vn is not within region Europe` + yêu cầu product currency VND. Gốc: DB còn **2 region** (Europe/EUR demo + VN/VND) → cart cũ dính Europe, `country_code=vn` hardcode mismatch; 4 sản phẩm demo English chỉ có EUR. **Script `make-store-vn-only.ts`** (idempotent): (1) xoá region Europe (soft-delete, order history còn đọc được), (2) giải phóng reservation tồn kho của order test rồi xoá 4 demo product (Medusa Sweatshirt/Shorts/Sweatpants/T-Shirt), (3) store `supported_currencies` → chỉ VND (default). **Verify API thật:** `/store/regions` chỉ trả Việt Nam/VND; product giá `229000 vnd`; 8 product đều có VND. `medusa build` pass. → Store giờ **VN-only single-region, VND**; storefront hardcode `country_code=vn` giờ luôn đúng. **Cart cũ (Europe + demo products đã xoá) hỏng** → user tạo giỏ mới trên `/vn`. Middleware regionMap cache 1h → **restart storefront** để bỏ Europe khỏi cache.

### Session 13 — 2026-07-04→05 (Rebrand Puzzles + admin media manager + banner/newsletter/collection/category covers + S3/R2 storage)

**Trigger:** loạt yêu cầu UI/admin sau MVP core: chốt tên thương hiệu **Puzzles**, cho operator tự quản ảnh cover các surface storefront (hero banner, danh mục, bộ sưu tập), thu newsletter, và chuẩn bị lưu trữ ảnh cho production. **Không nằm trong 6 phase gốc** — ghi lại đây để plan khớp code thực tế. Phần lớn nằm trong **commit `d8a8f97` (2026-07-05)**; slice S3/R2 storage **chưa commit** (working tree).

**Đã làm (committed `d8a8f97`):**
- **Rebrand Puzzles:** brand storefront đổi "Routine"→**Puzzles** (logo, JSON-LD, metadata). Design-handoff folder + token name `routine` giữ nguyên (không rename).
- **Module `homeBanner`** (folder `home-banner`): admin CRUD `/admin/home-banners`; public `/store/home-banners` trả banner **live** (is_active + trong khoảng starts_at/ends_at), sort theo rank. Home hero là server component đọc `listHomeBanners` (revalidate 60) → fallback slides khi rỗng. `link_url` free-form (sale = link tới collection admin tạo).
- **Module `newsletterSubscriber`** (folder `newsletter`): public `POST /store/newsletter` (idempotent, email unique+lowercase); admin `GET /admin/newsletter-subscribers` + trang "Đăng ký nhận tin" + CSV export. Home form dark section wired.
- **Collection covers:** Medusa collection không có field ảnh → cover ở `metadata.thumbnail` (`/hero/*.jpg`). Storefront đọc ở home showcase + `/collections` index + detail (revalidate 60). Set qua collection-thumbnail widget **hoặc** media-manager tab. Seed `seed-collections-vn.ts` (4 collection).
- **Category covers + drag reorder:** category cover cũng ở `metadata.thumbnail`. `category-thumbnail` widget (upload cover + sửa name). CategoryTiles (home) ưu tiên thumbnail, loại gender men/women. Gender-banners dùng men/women category thumbnail.
- **Media manager** (`/app/media-manager`, label "Tuỳ chỉnh ảnh"): 1 trang tabbed gom mọi cover-image surface — **Banner** / **Danh mục** (clone Categories: nested tree, **drag-drop reorder qua @dnd-kit** ghi `rank`, full CRUD + product assignment + upload ảnh ở create/edit) / **Bộ sưu tập** (image-only). Chỉ `page.tsx` đăng ký route; `*-panel.tsx` là component import (tránh trùng route native).
- **File-URL port fix:** local file provider default `:9000` nhưng server `:9001` → URL upload hỏng. Fix 2 lớp: `medusa-config.ts` set `backend_url`; `normalizeUploadUrl` (`src/admin/lib/upload.ts`) rewrite localhost→admin origin.

**Đã làm (working tree — CHƯA commit):**
- **File storage env-gated S3/R2:** `medusa-config.ts` chọn provider theo env — `S3_BUCKET` set → `file-s3` (AWS/**Cloudflare R2**/DO/MinIO; `S3_FORCE_PATH_STYLE=true` cho R2/MinIO), else → `file-local` (dev). Chuyển đổi **config-only** (vì `normalizeUploadUrl` giữ URL S3 tuyệt đối). `.env.template` document đủ key. Storefront `next.config` cho phép host S3 + env R2. → **giải quyết blocker "upload ảnh review cần media storage"** từ Session 5–6 (hạ tầng đã có; chưa wire vào review UI).

**Verify:** `npm run build` (backend + admin + storefront) pass (theo commit + session trước). Chưa smoke-test media-manager end-to-end trên browser trong log này.

**Migration handoff:** sau khi pull, chạy `npx medusa db:migrate` để tạo bảng `home_banner` + `newsletter_subscriber`. Seed collection: `npx medusa exec ./src/scripts/seed-collections-vn.ts`.

**Còn treo:**
- Slice S3/R2 storage + panel tweaks + CLAUDE.md **chưa commit** (git working tree: 7 file modified + `src/admin/lib/upload.ts` untracked).
- **Deploy/hosting** chờ user kiểm tra GitHub Student pack (hạn ~2026-07-06) trước khi chốt free-tier target (Postgres + R2 + Node runtime cho image optimizer).
- Wire upload ảnh review vào PDP review UI (hạ tầng storage giờ đã sẵn).
- Bỏ trang native "Categories" khi user xác nhận (hiện giữ song song để test).
