---
phase: 5
title: "Vietnam Localization & Payments"
status: in-progress
effort: "L"
---

# Phase 5: Vietnam Localization & Payments

## Overview
Bản địa hoá cho thị trường Việt Nam: giao diện tiếng Việt, tiền tệ VND, thanh toán, định dạng địa chỉ VN.

<!-- Updated: Validation Session 1 — payment=COD-only MVP (backend chưa có provider nào, chỉ default manual; Stripe KHÔNG được wire); i18n=next-intl. VietQR/SePay hạ xuống điều kiện/bản sau. (PROVISIONAL — chờ user xác nhận) -->
**Quyết định (provisional, Session 1):** MVP dùng **COD** (Medusa default manual provider). **VietQR/SePay** để bản sau khi có merchant account. Stripe hiện chưa cấu hình ở backend — không đưa vào MVP. i18n dùng **next-intl**.

## Requirements
- Functional: UI tiếng Việt; region VN với currency VND; ít nhất 1 phương thức thanh toán nội địa; địa chỉ VN.
- Non-functional: giữ i18n routing `[countryCode]` sẵn có; giá hiển thị nguyên bản (KHÔNG chia 100), format VND.

## Architecture
- **i18n**: dùng `next-intl` (App Router/RSC), thêm ngôn ngữ `vi` (MVP một ngôn ngữ). Chuỗi UI tách ra file locale, mở đường đa ngôn ngữ về sau.
- **Region/currency VND**: cấu hình region Việt Nam + currency VND trong Medusa (admin/seed); storefront format tiền theo `vi-VN`.
- **Thanh toán nội địa** (payment-integration skill):
  - **COD**: fallback tối thiểu MVP — payment provider manual.
  - **VietQR/SePay**: provider tuỳ chỉnh trong Medusa payment module + webhook xác nhận thanh toán → cập nhật order. Nếu chưa có merchant account → dừng ở COD, đánh dấu VietQR là bản sau.
- **Địa chỉ VN**: form địa chỉ theo Tỉnh/Thành → Quận/Huyện → Phường/Xã (MVP có thể dùng field text + tỉnh dropdown).

## Related Code Files
- Backend:
  - Modify: `apps/backend/medusa-config.ts` (đăng ký payment provider)
  - Create: `apps/backend/src/modules/payment-{cod,sepay}/*` (provider)
  - Create: `apps/backend/src/api/store/.../webhook` (SePay/VietQR webhook) nếu triển khai
  - Modify: seed/region config (VN, VND)
- Storefront:
  - Create: `apps/storefront/src/lib/i18n/*` + file locale `vi`
  - Modify: `apps/storefront/src/lib/util/money.ts` hoặc nơi format giá (VND, `vi-VN`)
  - Modify: `apps/storefront/src/modules/checkout/components/payment/*` (hiển thị phương thức nội địa, QR)
  - Modify: `apps/storefront/src/modules/checkout/components/addresses/*` (địa chỉ VN)

## Implementation Steps
1. Chốt i18n framework; cài đặt scaffolding + tách chuỗi UI trọng yếu sang `vi`.
2. Cấu hình region VN + VND; format giá `vi-VN` toàn storefront.
3. **COD provider** (tối thiểu MVP): đăng ký + hiển thị ở checkout, tạo order trạng thái chờ.
4. (Điều kiện) **SePay/VietQR**: provider + render QR ở checkout + webhook xác nhận → capture payment. Test sandbox.
5. Form địa chỉ VN (tỉnh/thành dropdown), validate số điện thoại VN.
6. Việt hoá email/thông báo đơn hàng cơ bản.
7. `npm run build` (backend + storefront) pass; test đặt hàng COD end-to-end.

## Success Criteria
- [ ] Giao diện các trang chính hiển thị tiếng Việt
- [ ] Giá hiển thị VND đúng định dạng `vi-VN`
- [ ] Đặt hàng COD end-to-end thành công (hoặc VietQR nếu có merchant)
- [ ] Địa chỉ VN nhập/lưu đúng
- [ ] `npm run build` pass

## Risk Assessment
- **VietQR/SePay** phụ thuộc merchant account + webhook → nếu chưa sẵn, MVP dừng ở COD (đã đủ acceptance). Ghi rõ trạng thái.
- i18n retrofit trên nhiều component → ưu tiên chuỗi ở trang mua hàng chính trước, mở rộng dần.
- Đảm bảo KHÔNG nhân/chia 100 khi xử lý giá VND.
