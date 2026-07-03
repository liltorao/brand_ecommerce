# Hướng dẫn phát triển với MedusaJS (v2) + Claude Code CLI

Gói này là **thiết kế tham chiếu** (12 màn web + 12 màn mobile). Tài liệu này ánh xạ chúng vào kiến trúc **MedusaJS v2** để Claude Code build nhanh & đúng.

> Đọc kèm `README.md` (design tokens, mô tả từng màn). File `.dc.html` là nguồn số liệu chi tiết nhất (mở, đọc inline style theo badge số 01–12).

---

## 0. Kiến trúc Medusa (nhắc nhanh)
- **Medusa backend** (`medusa`) — commerce engine: products, categories, collections, cart, orders, customers, promotions, fulfillment, payment. Expose **Store API** + **Admin API**.
- **Storefront** — Next.js 14 App Router (starter chính thức `@medusajs/nextjs-starter`), gọi backend qua **`@medusajs/js-sdk`** trong các server action ở `src/lib/data/*`.
- **Custom modules** — cho nghiệp vụ Medusa chưa có sẵn (review, wishlist, payment provider VN). Tạo bằng `npx medusa` module + API routes + (tuỳ chọn) admin widget.

Storefront style: starter dùng **Tailwind + Medusa UI (`@medusajs/ui`)**. Thiết kế Routine là monochrome + Bricolage Grotesque/Archivo → cần **override Tailwind theme** cho khớp tokens trong README (đừng để nguyên theme mặc định của starter).

---

## 1. Setup
```bash
# backend
npx create-medusa-app@latest routine --with-nextjs-starter
# chọn tạo cả storefront khi được hỏi
```
Rồi mở Claude Code tại thư mục dự án (`claude`) và bắt đầu.

**Prompt khởi tạo theme:**
> Đọc `design_handoff_routine_ecommerce/README.md` phần Design Tokens. Cấu hình `tailwind.config.js` của storefront: thêm màu `ink #141414`, `paper #faf8f4`, `surface #f2efe9`, `accent #b23a2e`…, nạp font Bricolage Grotesque (display) + Archivo (body) qua `next/font`. Ghi đè các component `@medusajs/ui` mặc định để dùng bảng màu này thay vì theme starter.

---

## 2. Ánh xạ 12 màn → route & dữ liệu Medusa

| # | Màn thiết kế | Route storefront | Dữ liệu / SDK Medusa | Sẵn có? |
|---|---|---|---|---|
| 01 | Trang chủ | `/[cc]/(main)/page.tsx` | `sdk.store.collection.list`, `sdk.store.product.list` (featured) | ✅ có sẵn, cần dựng lại UI |
| 02 | Danh mục (PLP) | `/[cc]/store`, `/categories/[...]`, `/collections/[handle]` | `sdk.store.category.list` + `product.list` (filter `category_id`, `options`, sort, `limit/offset`) | ✅ |
| 03 | Chi tiết SP (PDP) | `/[cc]/products/[handle]` | `sdk.store.product.retrieve` (variants, options, prices, images) | ✅ |
| 04 | Giỏ hàng | `/[cc]/cart` | `sdk.store.cart` (retrieve, lineItems create/update/delete) | ✅ |
| 05 | Thanh toán | `/[cc]/(checkout)/checkout` | addresses, `shippingOptions`, `paymentProviders`, `completeCart` | ✅ (xem mục Payment) |
| 06 | Tài khoản | `/[cc]/account` (+ `/account/orders`) | `sdk.store.customer`, `order.list` | ✅ |
| 07 | Tìm kiếm | `/[cc]/search` (feature MeiliSearch/Algolia của starter) | plugin search hoặc `product.list` `q=` | ⚠️ bật feature |
| 08 | Đăng nhập/Đăng ký | `/[cc]/account` (login-register) | `sdk.auth.login/register`, `customer.create` | ✅ |
| 09 | Giỏ hàng trống | trạng thái rỗng của `/cart` | cart không có line item | ✅ (chỉ là UI state) |
| 10 | Chi tiết đơn hàng | `/[cc]/account/orders/details/[id]` | `sdk.store.order.retrieve` (fulfillments → tracker) | ✅ |
| 11 | Đánh giá | — | **cần Custom Module `product_review`** | ❌ tự build |
| 12 | Yêu thích (Wishlist) | — | **cần Custom Module `wishlist`** | ❌ tự build |

`[cc]` = countryCode (Medusa starter dùng region theo quốc gia, ví dụ `/vn`).

---

## 3. Các phần CẦN CUSTOM MODULE (nói rõ với Claude)

### 11. Đánh giá sản phẩm
> Tạo Medusa module `product_review` (model: id, product_id, customer_id, rating 1–5, title, content, images[], approved). Thêm Store API `POST /store/products/:id/reviews` + `GET`, và Admin API để duyệt. Ở PDP hiển thị điểm trung bình + danh sách; form gửi đánh giá theo màn 11 (chọn sao, upload ảnh, ẩn danh).

### 12. Wishlist
> Tạo module `wishlist` (wishlist thuộc customer, chứa các variant/product). Store API thêm/xóa/list. Route `/[cc]/account/wishlist` render theo màn 12 (tim đỏ + nút "Thêm vào giỏ"). Nút ♡ trên ProductCard toggle wishlist.

### 05. Thanh toán VN
- **COD** = `manual` payment provider (bật sẵn) — map thành lựa chọn "COD" trong màn 05.
- **Thẻ/Visa** → Stripe payment module (chính thức).
- **Momo / ZaloPay / Fundiin** → **custom payment provider** (implement `AbstractPaymentProvider`). Nói rõ để Claude tạo provider riêng, đừng giả định có sẵn.

---

## 4. Quy tắc để Claude build đúng
- **Nguồn style = file hi-fi** (`Routine Mobile Hi-fi.dc.html`), **nguồn layout/luồng = wireframe**. Web bám wireframe cho bố cục, lấy màu/typography từ hi-fi — KHÔNG style theo màu xám wireframe.
- **Dùng data thật của Medusa**, không hardcode. Số liệu trong file `.dc.html` chỉ là mẫu.
- **Tái sử dụng module data của starter** (`src/lib/data/products.ts`, `cart.ts`, `customer.ts`…) thay vì gọi SDK rải rác.
- **Region/currency**: giá hiển thị lấy từ variant theo region (VND) — dùng helper format của starter, không tự format "349.000đ" cứng.
- **Ảnh**: `<image-slot>` trong prototype → `next/image` với URL từ Medusa (`product.thumbnail`, `images[]`). Icon emoji → Lucide.
- Làm **tuần tự 01→12**, mỗi màn 1 commit. Backend module (11,12, payment VN) làm trước khi build UI phụ thuộc.

## 5. Prompt tổng mẫu
> Tôi dùng MedusaJS v2 (backend + Next.js starter). Đọc `design_handoff_routine_ecommerce/README.md` và `MEDUSA_DEV_GUIDE.md`. Dựng lại storefront Routine: ghi đè theme Tailwind theo tokens, rồi build lần lượt màn 01→12 theo bảng ánh xạ route/SDK. Với màn 11 (đánh giá), 12 (wishlist) và thanh toán Momo/ZaloPay: tạo custom module/payment provider trước. Dùng data thật qua js-sdk, không hardcode. Hỏi lại tôi khi cần seed dữ liệu hoặc key thanh toán.
