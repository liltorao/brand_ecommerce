---
phase: 6
title: "SEO & Performance"
status: completed
effort: "M"
---

# Phase 6: SEO & Performance

## Overview
Tối ưu SEO và hiệu năng cho toàn store: JSON-LD structured data, metadata/canonical/hreflang đầy đủ, sitemap, tối ưu ảnh và Core Web Vitals. Làm sau khi các trang P2/P3 ổn định.

## Requirements
- Functional: JSON-LD Product/Breadcrumb/Organization; metadata + OpenGraph mọi trang; canonical; hreflang đa region; sitemap sản phẩm/danh mục.
- Non-functional: Lighthouse SEO ≥ 95, Performance ≥ 85 (mobile); LCP tốt, CLS ~0, INP thấp.

## Architecture
- **Structured data**: component render `<script type="application/ld+json">`.
  - PDP: `Product` + `Offer` (giá VND, availability theo tồn kho) + `BreadcrumbList`.
  - Category/collection: `BreadcrumbList` + `ItemList`.
  - Layout: `Organization` + `WebSite` (+ SearchAction).
- **Metadata**: mở rộng `generateMetadata` sang mọi trang (home, category, collection, search) — hiện mới có ở PDP. Thêm `alternates.canonical` + `alternates.languages` (hreflang) theo region.
- **Sitemap**: `next-sitemap` đã cấu hình; bổ sung dynamic route cho product/category; set `siteUrl` production. Kiểm tra `robots.txt`.
- **Ảnh & CWV**: chuẩn hoá `next/image` (sizes/priority cho LCP hero + ảnh PDP đầu tiên), lazy-load phần dưới, font-display swap, giảm CLS bằng aspect-ratio cố định. ISR/`revalidate` cho trang sản phẩm/danh mục.

## Related Code Files
- Create: `apps/storefront/src/modules/common/components/structured-data/*` (Product, Breadcrumb, Organization JSON-LD)
- Modify: `apps/storefront/src/app/[countryCode]/(main)/products/[handle]/page.tsx` (JSON-LD + canonical/hreflang)
- Modify: `apps/storefront/src/app/[countryCode]/(main)/{store,categories/[...category],collections/[handle],search}/*` (generateMetadata + JSON-LD)
- Modify: `apps/storefront/src/app/[countryCode]/(main)/layout.tsx` (Organization/WebSite JSON-LD)
- Modify: `apps/storefront/next-sitemap.js` (siteUrl, dynamic paths) + `next.config.js` (image config, revalidate)

## Implementation Steps
1. Tạo component structured-data tái sử dụng; gắn `Product`+`Offer`+`Breadcrumb` vào PDP.
2. Thêm `BreadcrumbList`+`ItemList` cho category/collection; `Organization`/`WebSite` ở layout.
3. Bổ sung `generateMetadata` cho các trang còn thiếu (home, listing, search) + `canonical`.
4. Thêm **hreflang** (`alternates.languages`) theo các region/countryCode.
5. Cấu hình `next-sitemap` production (`siteUrl`, product/category dynamic) + kiểm tra `robots.txt`.
6. Tối ưu ảnh: `priority` cho LCP, `sizes` đúng, aspect-ratio cố định giảm CLS; ISR `revalidate` cho product/category.
7. Đo Lighthouse + Rich Results Test; sửa tới khi đạt ngưỡng.

## Success Criteria
- [ ] JSON-LD Product/Breadcrumb hợp lệ trên Google Rich Results Test
- [ ] Mọi trang chính có metadata + OpenGraph + canonical; hreflang đúng theo region
- [ ] Sitemap + robots đúng, chứa product/category
- [ ] Lighthouse (mobile): SEO ≥ 95, Performance ≥ 85; CLS ~0
- [ ] `npm run build` pass

## Risk Assessment
- `availability`/`price` trong Offer phải khớp tồn kho/giá thật (Phase 3/5) → lấy từ cùng nguồn dữ liệu, tránh sai lệch bị Google phạt.
- hreflang sai gây lỗi index → chỉ khai báo region thực sự phục vụ.
- Theo dõi CWV sau khi thêm ảnh/lookbook (Phase 1) để không hồi quy LCP.
