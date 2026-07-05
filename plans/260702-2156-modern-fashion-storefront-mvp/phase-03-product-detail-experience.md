---
phase: 3
title: "Product Detail Experience"
status: completed
effort: "M"
---

# Phase 3: Product Detail Experience

## Overview
Nâng cấp PDP đạt độ giàu như O Lingerie (adapt cho áo): gallery nhiều ảnh + zoom, color swatch, **size S/M/L/XL bằng nút** (KHÔNG band+cup — đó là đặc thù nội y), size guide 2 tab, thông tin chất liệu/cách giặt/fit + "người mẫu mặc size", "Complete the Look" + "You May Also Like", PDP FAQs, recently viewed.

<!-- Updated: Re-plan Session 2 — thêm richness kiểu O Lingerie: chất liệu/care/model-size, size guide 2 tab (bảng + cách đo), Complete the Look, PDP FAQs. Size vẫn là S/M/L/XL (bỏ band+cup nội y). -->

## Requirements
- Functional: gallery ảnh + zoom/thumbnails; color swatch; size selector hiển thị hết hàng; size guide modal; related products; recently viewed.
- Non-functional: chọn biến thể mượt (không reload), giữ SSR cho SEO PDP, ảnh tối ưu.

## Architecture
- PDP hiện có gallery + chọn biến thể; mở rộng chứ không viết lại. Color/size là product **options** → map option "màu" ra swatch, option "size" ra hàng nút.
- **Tồn kho theo biến thể**: dùng `variant.inventory_quantity`/`manage_inventory` để disable size hết hàng (fetch với field tồn kho).
- **Size guide** (kiểu O Lingerie): modal 2 tab — **"Bảng size"** (số đo ngực/vai/dài áo, quy đổi S–XL) + **"Cách đo"** (hướng dẫn đo). Dữ liệu tĩnh theo product type (áo phông/hoodie/sơ mi) trong storefront.
- **Thông tin sản phẩm** (accordion/tab): chất liệu, hướng dẫn giặt, fit notes; dòng **"Người mẫu mặc size…"** (đọc từ metadata sản phẩm nếu có, fallback ẩn).
- **Complete the Look / You May Also Like**: gợi ý phối + sản phẩm liên quan cùng category/collection qua `listProducts` (loại trừ sản phẩm hiện tại).
- **PDP FAQs**: accordion tĩnh (size/giao hàng/đổi trả) — component dùng chung, i18n-able.
- **Recently viewed**: client-side, lưu handle vào `localStorage`, render component đọc lại.

## Related Code Files
- Modify: `apps/storefront/src/modules/products/templates/index.tsx` (bố cục PDP)
- Modify: `apps/storefront/src/modules/products/components/image-gallery/*` (zoom, thumbnails)
- Modify: `apps/storefront/src/modules/products/components/product-actions/*` (color swatch, size selector + tồn kho)
- Create: `apps/storefront/src/modules/products/components/size-guide/*` (modal + bảng số đo)
- Create: `apps/storefront/src/modules/products/components/related-products/*` (hoặc mở rộng bản có sẵn)
- Create: `apps/storefront/src/modules/products/components/recently-viewed/*`
- Modify: `apps/storefront/src/lib/data/products.ts` (fetch field tồn kho, related)

## Implementation Steps
1. **Gallery**: thumbnails + ảnh chính, zoom hover/tap; dùng `next/image` với sizes hợp lý.
2. **Color swatch**: render option màu thành swatch (map tên màu → mã màu; fallback ảnh biến thể).
3. **Size selector**: hàng nút size; fetch tồn kho, disable/gạch size hết hàng; hiển thị "Chỉ còn N".
4. **Size guide**: nút "Bảng size" mở modal 2 tab (Bảng size theo áo phông/hoodie/sơ mi + Cách đo).
5. **Thông tin sản phẩm**: accordion chất liệu/cách giặt/fit + dòng "Người mẫu mặc size…" (metadata, fallback ẩn).
6. **Add to cart**: cập nhật theo biến thể đã chọn, trạng thái hết hàng/nút disabled rõ ràng.
7. **Complete the Look + You May Also Like**: 2 carousel cuối PDP (phối đồ + liên quan theo category/collection).
8. **PDP FAQs**: accordion tĩnh (size/giao hàng/đổi trả).
9. **Recently viewed**: ghi handle vào `localStorage` khi xem PDP; component hiển thị ở PDP + trang chủ.

## Success Criteria
- [ ] Chọn màu/size (S/M/L/XL) mượt, size hết hàng bị disable, hiển thị tồn kho
- [ ] Size guide modal 2 tab (bảng size + cách đo) đúng theo loại áo
- [ ] Accordion chất liệu/care/fit + "người mẫu mặc size" (ẩn khi thiếu data)
- [ ] Complete the Look + You May Also Like + PDP FAQs hiển thị đúng, không lỗi khi rỗng
- [ ] Recently viewed hoạt động
- [ ] PDP giữ SSR + metadata (chuẩn bị structured data cho Phase 6)
- [ ] `npm run build` pass

## Risk Assessment
- Map tên màu → mã màu không chuẩn hoá → fallback dùng ảnh swatch của biến thể.
- Dữ liệu size guide theo category cần định nghĩa thủ công cho MVP; giữ đơn giản (2–3 bảng).
