---
phase: 4
title: "Wishlist & Personalization"
status: completed
effort: "M"
---

# Phase 4: Wishlist & Personalization

## Overview
Wishlist + các tính năng gắn kết kiểu O Lingerie: backend module wishlist + UI thêm/xoá + trang yêu thích + **chia sẻ wishlist**; **newsletter popup giảm 10%**; **live chat / concierge tư vấn**.

<!-- Updated: Re-plan Session 2 — mở rộng "Wishlist & Engagement": thêm wishlist share, newsletter 10% popup, concierge chat (kiểu O Lingerie). -->

### Engagement add-ons (Session 2)
- **Chia sẻ wishlist**: tạo link chia sẻ (read-only) danh sách yêu thích. MVP: encode danh sách product handle vào URL `/wishlist/shared?ids=...` render server-side (không cần lưu DB), hoặc token nếu cần bảo mật.
- **Newsletter popup**: modal bắt email "Giảm 10%" (hiện 1 lần, lưu cờ `localStorage`). Lưu email qua Medusa customer group/newsletter provider hoặc route custom `/store/newsletter`.
- **Concierge chat**: nhúng widget chat bên thứ ba (Tawk.to/Crisp/Messenger) qua script client-only; không tự xây backend chat (YAGNI).

## Requirements
- Functional: thêm/xoá sản phẩm khỏi wishlist; xem trang "Yêu thích"; nút wishlist trên product card + PDP.
- Non-functional: theo đúng pattern Medusa (Module → Workflow → API Route → SDK); mutation qua workflow; chỉ GET/POST/DELETE.

## Architecture (Backend — building-with-medusa)
- **Module** `wishlist`: data model `Wishlist` (customer_id) + `WishlistItem` (product_id / variant_id). Module name camelCase.
- **Module link**: liên kết `WishlistItem` ↔ `Product` để lấy dữ liệu sản phẩm qua `query.graph()`.
- **Workflows**: `addWishlistItem`, `removeWishlistItem` (validate ownership trong step, không ở route).
- **API routes** (authenticated store, `AuthenticatedMedusaRequest`):
  - `GET /store/customers/me/wishlist` — danh sách
  - `POST /store/customers/me/wishlist/items` — thêm
  - `DELETE /store/customers/me/wishlist/items/:id` — xoá
- Chạy migration sau khi tạo module + link.

## Architecture (Storefront — building-storefronts)
- Gọi route custom qua `sdk.client.fetch(...)` (KHÔNG `fetch()` trần, KHÔNG `JSON.stringify` body).
- Nút wishlist (component dùng chung) trên product card (Phase 1) + PDP (Phase 3).
- Trang `/account/wishlist` liệt kê, dùng product card.
- Khách chưa đăng nhập: chuyển hướng đăng nhập (MVP không làm guest wishlist).

## Related Code Files
- Create: `apps/backend/src/modules/wishlist/{index.ts,models/*,service.ts}`
- Create: `apps/backend/src/links/wishlist-item-product.ts`
- Create: `apps/backend/src/workflows/{add-wishlist-item,remove-wishlist-item}.ts` (+ steps)
- Create: `apps/backend/src/api/store/customers/me/wishlist/route.ts` + `items/route.ts` + `items/[id]/route.ts`
- Create: `apps/storefront/src/lib/data/wishlist.ts`
- Create: `apps/storefront/src/modules/common/components/wishlist-button/*`
- Create: `apps/storefront/src/app/[countryCode]/(main)/account/@dashboard/wishlist/page.tsx` + `modules/account/components/wishlist/*`

## Implementation Steps
1. Tạo module `wishlist` + models; chạy `db:generate` + `db:migrate`.
2. Tạo module link `WishlistItem ↔ Product`; migrate.
3. Viết workflows add/remove (ownership check trong step).
4. Viết API routes authenticated (GET/POST/DELETE) + middleware validate body (Zod, export schema + type).
5. `npm run build --prefix apps/backend` — sửa lỗi type tới khi pass.
6. Storefront: `lib/data/wishlist.ts` (SDK), wishlist-button (optimistic + rollback onError).
7. Trang `/account/wishlist`; gắn nút vào product card + PDP.

## Success Criteria
- [ ] Thêm/xoá wishlist hoạt động, trạng thái nút phản ánh đúng
- [ ] Trang yêu thích liệt kê đúng sản phẩm; **chia sẻ wishlist** qua link hoạt động
- [ ] **Newsletter popup 10%** hiện đúng (1 lần), bắt email
- [ ] **Concierge chat widget** nhúng, hiển thị ở mọi trang
- [ ] Backend theo pattern (workflow cho mutation, GET/POST/DELETE, camelCase module)
- [ ] `npm run build` (backend + storefront) pass

## Risk Assessment
- Đồng bộ trạng thái nút giữa nhiều nơi → dùng React Query + invalidate query key `wishlist` sau mutation.
- Guest wishlist ngoài scope MVP → yêu cầu đăng nhập, thông báo rõ.
