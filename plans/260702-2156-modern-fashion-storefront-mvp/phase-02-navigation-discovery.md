---
phase: 2
title: "Navigation & Discovery"
status: completed
effort: "L"
---

# Phase 2: Navigation & Discovery

## Overview
Chức năng khám phá sản phẩm cốt lõi: mega-menu theo **loại sản phẩm** (Shop All · Best Sellers · Áo phông · Hoodie · Sơ mi · Sets · Collections · Gifts · Size Guide — kiểu O Lingerie), faceted filter (size S/M/L/XL, màu, giá, danh mục, bộ sưu tập), search, và **thanh feature** (Đổi trả/Giao nhanh/Thanh toán an toàn/Tư vấn).

<!-- Updated: Re-plan Session 2 — nav taxonomy O Lingerie (loại sản phẩm) thay Nam/Nữ/Trẻ em; size filter = S/M/L/XL; thêm feature bar. -->

## Requirements
- Functional: mega-menu đa cấp; filter đa chiều trên trang listing/category/collection; sort mở rộng; search với gợi ý + trang kết quả.
- Non-functional: filter phản ánh vào URL (shareable, SSR-friendly), giữ SEO cho trang listing, mobile filter dạng drawer.

## Architecture
- **Mega-menu**: nguồn dữ liệu là product categories (parent/child) qua `listCategories`, map sang taxonomy loại sản phẩm (Áo phông/Hoodie/Sơ mi/Sets/Collections/Gifts). Render server component, panel mở khi hover/focus.
- **Feature bar**: dải static dưới header (Đổi trả miễn phí · Giao nhanh · Thanh toán an toàn · Tư vấn) — component tĩnh, i18n-able.
- **Faceted filter**: đọc/ghi trạng thái qua query params (`?size=&color=&minPrice=&category=&sortBy=`). Trang listing là RSC đọc searchParams, gọi lại `listProducts` với filter.
  - Size/màu là product **options** → xác minh khả năng lọc theo option value của store product list; nếu không hỗ trợ trực tiếp, fallback: lọc theo product **tags** hoặc `query.index()` phía backend (route custom `/store/products` mở rộng).
  - Giá: lọc theo `variants.calculated_price` range hoặc lọc phía server sau khi lấy giá.
- **Search**: MVP dùng search cơ bản của Medusa (`q` param trên product list) + trang `/search`. (Algolia/Meilisearch để dành bản sau — YAGNI cho MVP.)

## Related Code Files
- Modify: `apps/storefront/src/modules/layout/templates/nav/index.tsx` (gắn mega-menu)
- Create: `apps/storefront/src/modules/layout/components/mega-menu/*`
- Modify: `apps/storefront/src/modules/store/components/refinement-list/index.tsx` (thêm filter panel)
- Create: `apps/storefront/src/modules/store/components/refinement-list/{size,color,price,category}-filter/*`
- Modify: `apps/storefront/src/modules/store/components/refinement-list/sort-products/index.tsx` (mở rộng options)
- Modify: `apps/storefront/src/lib/data/products.ts`, `categories.ts` (truyền filter params)
- Create: `apps/storefront/src/app/[countryCode]/(main)/search/page.tsx` + `modules/search/*`
- (Điều kiện) Create backend: `apps/backend/src/api/store/products/route.ts` nếu cần lọc option nâng cao

## Implementation Steps
1. **Xác minh sớm (spike)**: kiểm tra store product list có lọc theo option value (size/màu) không. Quyết định: dùng API sẵn có hay route custom + `query.index()`. Ghi kết quả vào plan.
2. Dựng **mega-menu** từ cây category; responsive (drawer mobile).
3. Dựng **filter panel**: size (nút), màu (swatch), giá (range), danh mục, bộ sưu tập; đồng bộ query params + nút "Xoá lọc".
4. Nối filter vào `listProducts` trên trang `store`, `categories/[...category]`, `collections/[handle]`.
5. Mở rộng **sort** (thêm bestseller/tên nếu dữ liệu hỗ trợ).
6. Filter mobile dạng drawer + hiển thị số kết quả + active filter chips.
7. **Search**: ô search ở header → trang `/search` gọi product list với `q`, hiển thị gợi ý danh mục.

## Success Criteria
- [ ] Mega-menu hiển thị đúng cây danh mục, hoạt động trên mobile
- [ ] Filter size/màu/giá/danh mục hoạt động, phản ánh vào URL, có thể share link
- [ ] Search trả kết quả từ `q`, có trang kết quả
- [ ] Trang listing vẫn SSR + giữ được metadata SEO
- [ ] `npm run build` pass

## Risk Assessment
- **Rủi ro chính**: lọc theo option value có thể không được store API hỗ trợ trực tiếp → làm spike bước 1 trước khi build UI. Fallback: tags/categories hoặc index module.
- Kết hợp nhiều filter + pagination dễ sai state → chuẩn hoá 1 util đọc/ghi searchParams (DRY).
