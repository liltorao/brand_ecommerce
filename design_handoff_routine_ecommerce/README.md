# Handoff: Routine — Website & App bán quần áo thời trang

## Overview
Bộ thiết kế cho nền tảng e-commerce thời trang **Routine** (thương hiệu quần áo nam nữ Việt Nam, tham chiếu routine.vn). Hai bản **đã đồng bộ số thứ tự & tên màn** (cùng 12 màn, badge 01–12):
1. **Wireframe web (low-fi)** — 12 trang desktop mô tả cấu trúc & luồng.
2. **Mockup mobile (hi-fi)** — 12 màn hình app iOS đã hoàn thiện màu sắc, typography, spacing.

Ánh xạ 1:1 giữa web và mobile theo số: 01 Trang chủ · 02 Danh mục · 03 Chi tiết sản phẩm · 04 Giỏ hàng · 05 Thanh toán · 06 Tài khoản · 07 Tìm kiếm · 08 Đăng nhập/Đăng ký · 09 Giỏ hàng trống · 10 Chi tiết đơn hàng · 11 Đánh giá · 12 Yêu thích.

Mục tiêu: xây dựng storefront + tài khoản người dùng cho web/app bán quần áo, từ duyệt sản phẩm đến thanh toán và quản lý đơn.

## About the Design Files
Các file trong gói này là **thiết kế tham chiếu viết bằng HTML** — prototype thể hiện giao diện & hành vi mong muốn, **không phải code production để copy trực tiếp**. Nhiệm vụ là **dựng lại các thiết kế này trong codebase mục tiêu** bằng framework & pattern có sẵn của dự án (React/Next.js, Vue/Nuxt, React Native, Flutter, SwiftUI…). Nếu chưa có codebase, hãy chọn framework phù hợp nhất (gợi ý: **Next.js + Tailwind** cho web, **React Native/Expo** cho app) rồi triển khai.

Các file HTML dùng định dạng "Design Component" (`.dc.html`) với runtime riêng — chỉ để xem/tham chiếu, không mang sang production. Đọc phần markup inline-style để lấy giá trị chính xác về màu, spacing, font.

## Fidelity
- **`Routine Wireframe.dc.html` — LOW-FIDELITY.** 12 trang desktop 1200px, wireframe khối xám có badge số 01–12, chỉ thể hiện cấu trúc & luồng. Dùng làm guide bố cục/chức năng; áp design system thật của codebase khi style.
- **`Routine Mobile Hi-fi.dc.html` — HIGH-FIDELITY.** Mockup mobile pixel-perfect: màu, font, spacing, trạng thái cuối. Dựng lại trung thực theo thông số bên dưới.

---

## Design Tokens (từ bản hi-fi)

### Màu sắc
| Token | Hex | Dùng cho |
|---|---|---|
| Ink (primary) | `#141414` | Chữ chính, nút primary, bezel, tab active, header tối |
| Paper | `#ffffff` | Nền chính |
| Paper warm | `#faf8f4` | Nền phụ (màn giỏ hàng, checkout, tài khoản) |
| Surface | `#f2efe9` | Nền chip, ô ảnh placeholder, ô input |
| Line | `#eee7db` / `#e0dacd` | Đường kẻ, viền input |
| Muted text | `#8a8578` / `#9a948a` | Chữ phụ, mô tả |
| Faint text | `#b3ac9f` / `#c9c2b4` | Placeholder, chevron, sao rỗng |
| **Accent** (tweakable) | `#b23a2e` (mặc định) | Tag sale, giá khuyến mãi, CTA nhấn, sao, progress. Các lựa chọn khác: `#141414`, `#3b6b4a`, `#7a5b3a` |
| Gold (tier badge) | gradient `#c9a227 → #e8c65a` | Huy hiệu thành viên Gold |
| Facebook blue | `#1877f2` | Icon "f" đăng nhập |

### Typography
- **Display**: `Bricolage Grotesque` — tiêu đề lớn, tên section, logo ROUTINE. Weights 700/800. letter-spacing âm (-0.3 đến -1.5px) cho heading lớn.
- **UI/Body**: `Archivo` — toàn bộ text còn lại. Weights 400/500/600/700/800.
- Cỡ chữ chính: heading màn 15–16px (Bricolage 700), tên SP 12.5–13px (500), giá 13–14px (700), giá lớn PDP 26px (800), label section 11–12px (700, letter-spacing 0.5px), caption/muted 11–12px (400–500).
- Logo "ROUTINE": Bricolage 800, letter-spacing 2–4px, uppercase.

### Spacing & hình khối
- Product card radius: **`--pr` tweakable, mặc định 10px** (range 0–24px).
- Card/sheet radius: 12–16px. Input radius: 11–13px. Chip/pill radius: 20–30px (bo tròn).
- Nút CTA: cao 52–54px, radius 12–13px.
- Padding màn: ngang 20–22px.
- Bezel điện thoại: khung ngoài `#141414`, radius 56px, padding 11px; màn trong radius 45px; notch 150×30px radius `0 0 20px 20px`; home indicator 132×5px.
- Grid sản phẩm mobile: 2 cột, gap `14–16px / 12px`. Ảnh tỷ lệ `aspect-ratio: 3/4`.
- Shadow phone: `0 40px 80px -30px rgba(0,0,0,.45)`. Card nổi: `0 8px 24px -12px rgba(0,0,0,.15)`.

### Tweakable props (bản hi-fi)
- `accent` (color) — màu nhấn thương hiệu.
- `productRadius` (range 0–24px, step 2) — bo góc thẻ sản phẩm.

---

## Screens / Views

### A. Wireframe web desktop (low-fi) — 12 trang, khung 1200px (badge 01–12)
1. **Trang chủ** — thanh util → header (logo, menu Nam/Nữ/Về Routine/Ten11/Ưu đãi, search, đăng nhập, giỏ) → hero carousel (mũi tên + dots) → 6 tile danh mục tròn → 2 banner Nam/Nữ → lưới "Sản phẩm mới" 4 cột có filter tab → lookbook full-bleed → dải 4 USP → cửa hàng + social → newsletter (nền tối) → footer 4 cột.
2. **Danh mục (PLP)** — breadcrumb, category banner, toolbar (đếm SP + sort + đổi cột), rail lọc trái (danh mục / size / màu / khoảng giá slider) + lưới 3 cột, phân trang.
3. **Chi tiết sản phẩm (PDP)** — cột thumbnail dọc + ảnh chính (zoom hover) + panel info (tên, rating, giá sale, swatch màu, chọn size + "hướng dẫn size", stepper số lượng, Thêm giỏ/Mua ngay, USP), tab Mô tả/Chất liệu/Đánh giá, lưới SP liên quan.
4. **Giỏ hàng** — danh sách item (ảnh, tên, biến thể, giá, stepper, xóa) + panel tóm tắt (mã giảm giá, tạm tính/giảm/ship, tổng, nút thanh toán).
5. **Thanh toán** — stepper 3 bước, form giao hàng (tỉnh/quận/phường select), phương thức vận chuyển (radio), phương thức thanh toán (COD/thẻ/ví/Fundiin), tóm tắt đơn, nút Đặt hàng.
6. **Tài khoản** — sidebar (avatar + tier + menu) + nội dung: tab trạng thái đơn, danh sách đơn (mã, trạng thái, ảnh, tổng, Xem chi tiết/Mua lại).
7. **Tìm kiếm** — header search mở rộng, dropdown gợi ý (tìm phổ biến + SP gợi ý), header kết quả + sort, lưới 4 cột.
8. **Đăng nhập/Đăng ký** — 2 cột: ảnh brand + form (2 tab, input, ghi nhớ/quên MK, nút, đăng nhập Facebook/Google).
9. **Giỏ hàng trống** — empty state giữa (icon tròn, tiêu đề, mô tả, nút "Tiếp tục mua sắm") + lưới "Có thể bạn thích" 4 cột.
10. **Chi tiết đơn hàng** — mã đơn + badge trạng thái, tracker 4 mốc ngang (Đã đặt/Xác nhận/Đang giao/Đã giao), 2 cột: danh sách SP + (địa chỉ nhận, tóm tắt thanh toán, nút Hỗ trợ/Mua lại).
11. **Đánh giá** — card giữa: mini SP, chọn sao lớn + nhãn, upload ảnh (dashed + slot), textarea nhận xét, toggle ẩn danh, nút Gửi đánh giá.
12. **Yêu thích (Wishlist)** — tiêu đề đếm SP + lưới 4 cột (tim đỏ đầy + nút "Thêm vào giỏ" mỗi thẻ).

### B. Mockup mobile hi-fi — 12 màn, khung iPhone 390px
Mọi màn có: status bar (9:41 + signal/battery), notch, home indicator. Nhiều màn có bottom tab bar 5 mục: Trang chủ `⌂` / Danh mục `▦` / Tìm kiếm `⌕` / Yêu thích `♡` / Tài khoản `◔` (mục active = `#141414`, còn lại `#a8a29a`).

1. **Trang chủ** — app bar (☰, logo, ⌕ + giỏ badge). Strip "FREESHIP…" nền `#141414`. Hero ảnh 470px + overlay gradient dưới + eyebrow "BỘ SƯU TẬP MỚI" + tiêu đề "Thu Đông 2026" + pill "KHÁM PHÁ →". Hàng chip danh mục (active đen, còn lại `#f2efe9`). Section "Hàng mới về" + "Xem tất cả" (accent). Lưới SP 2 cột. Banner editorial 210px overlay trái. Tab bar (Trang chủ active).
2. **Danh mục** — app bar (←, "ÁO NAM", ⌕). Bar Bộ lọc | Sắp xếp (chia đôi, viền dưới). Dòng đếm SP + chip lọc active (đen, có ✕). Lưới 2 cột.
3. **Chi tiết SP (PDP)** — ảnh full 500px, status bar chữ trắng overlay, nút ← và ♡ tròn nền trắng, dots gallery. Info: eyebrow "ÁO SƠ MI · NAM", tên (Bricolage), rating sao + "4.5 · 87 đánh giá", giá 449.000đ (800/26px) + giá gạch + tag -20%. Swatch màu (item chọn có outline). Chọn size (M active nền đen, XL disabled `#cfc9bc`) + "Bảng size". Mô tả. **Sticky bottom bar**: ô ♡ + nút "THÊM VÀO GIỎ — 449K".
4. **Giỏ hàng** — app bar "GIỎ HÀNG (3)". Thanh progress freeship ("Mua thêm 183.000đ…" + bar 64% accent). Item (card trắng radius 14, ảnh 78×98, tên, biến thể, giá 800, stepper viền tròn). Ô mã giảm giá dashed + nút Áp dụng. **Sticky summary**: tạm tính/giảm/tổng (800/22px) + nút "THANH TOÁN" đen.
5. **Thanh toán** — stepper 3 bước (1 xong ✓, 2 accent active, 3 rỗng). Form giao hàng (input warm). Vận chuyển (radio, item chọn viền `#141414`, chấm 5px). Thanh toán (COD chọn, thẻ/ví). **Sticky bottom**: Tổng + nút "ĐẶT HÀNG" nền accent.
6. **Tài khoản** — header **nền tối `#141414`** chữ trắng: avatar tròn 60px, tên, badge Gold gradient, progress điểm (nền trắng mờ, fill `#e8c65a`). Card trạng thái đơn nổi (chờ xác nhận/đang giao/đã giao/đánh giá) đè lên header (margin âm -14). "Đơn gần đây" list. Menu list (địa chỉ/yêu thích/ưu đãi/hỗ trợ, chevron ›). Tab bar (Tài khoản active).
7. **Tìm kiếm** — ô search active (nền `#f2efe9`, có ⌕ + text + ✕) + "Hủy". "Tìm kiếm gần đây" (list có ↺ + ↖). "Xu hướng tìm kiếm" (chip). "Gợi ý cho bạn" (lưới 2). Tab bar (Tìm kiếm active).
8. **Đăng nhập/Đăng ký** — ảnh brand top 250px + overlay tối + logo ROUTINE giữa + nút ✕. 2 tab (Đăng nhập active gạch chân đen). Input SĐT/email, mật khẩu (👁), ghi nhớ + quên MK (accent). Nút "ĐĂNG NHẬP" đen. Divider "HOẶC TIẾP TỤC VỚI". 2 nút Facebook/Google. Link "Đăng ký ngay".
9. **Giỏ hàng trống** — app bar "GIỎ HÀNG". Empty state giữa: vòng tròn 96px icon 🛍, tiêu đề "Giỏ hàng đang trống", mô tả, nút "KHÁM PHÁ SẢN PHẨM" đen. Section "Có thể bạn thích" (lưới 2).
10. **Chi tiết đơn hàng** — banner trạng thái nền đen ("Đang giao hàng 🚚" + dự kiến giao). Tracker 4 mốc ngang (Đã đặt/Xác nhận ✓ accent, Đang giao ● có glow, Đã giao ○ rỗng; line nền `#eee7db`, đoạn xong accent 44%). Block địa chỉ, danh sách SP, tóm tắt thanh toán + phương thức. Nút "Liên hệ hỗ trợ" (viền) + "Mua lại" (đen).
11. **Viết đánh giá** — mini card SP. Chọn sao lớn (34px, 4/5 accent, còn lại `#e0dacd`) + nhãn "Hài lòng". Upload ảnh (ô dashed ＋ + 2 slot). Textarea nhận xét + toggle ẩn danh. **Sticky**: nút "GỬI ĐÁNH GIÁ" đen.
12. **Yêu thích (Wishlist)** — app bar "YÊU THÍCH" + giỏ. "8 sản phẩm đã lưu". Lưới 2 cột: tim đỏ đầy `♥` accent nền trắng shadow + nút "🛍 Thêm vào giỏ" đen mỗi thẻ. Tab bar (Yêu thích active).

---

## Interactions & Behavior
- **Điều hướng**: bottom tab (mobile) chuyển 5 khu chính. Header web menu → PLP. Card SP → PDP. Giỏ → Checkout → Xác nhận. Tài khoản → Chi tiết đơn → Đánh giá.
- **PDP**: chọn màu/size cập nhật biến thể; stepper số lượng; "Thêm vào giỏ" tăng badge giỏ + toast; gallery vuốt (dots đồng bộ).
- **PLP**: mở panel/bottom-sheet lọc (size/màu/khoảng giá slider); sort dropdown; chip lọc active có ✕ để bỏ; phân trang / infinite scroll.
- **Giỏ**: stepper cập nhật tạm tính realtime; progress freeship theo ngưỡng 500K; nhập mã giảm giá; xóa item.
- **Checkout**: select tỉnh/quận/phường phụ thuộc; đổi phương thức ship cập nhật phí & tổng; validate form.
- **Wishlist**: toggle tim thêm/xóa; "Thêm vào giỏ" nhanh.
- **Đánh giá**: chọn sao đổi nhãn (Tệ→Tuyệt vời); upload nhiều ảnh; giới hạn ký tự tùy chọn.
- **Empty states**: giỏ trống, wishlist trống, không có kết quả tìm kiếm.
- **Transitions**: sticky bar dùng `backdrop-filter: blur`; nút có hover/active (đề xuất darken ink ~8%, scale 0.98 active). Ảnh nên có skeleton khi loading.

## State Management
- `cart[]` (id, biến thể màu/size, số lượng, giá), tổng phụ/giảm/ship/tổng, mã giảm giá.
- `wishlist[]` (id sản phẩm).
- `auth` (user, tier, điểm, token) — điều khiển header/tài khoản.
- `productFilters` (danh mục, size[], màu[], khoảng giá, sort) + `pagination`.
- `selectedVariant` trên PDP (màu, size, số lượng).
- `checkout` (địa chỉ, phương thức ship, phương thức thanh toán, bước hiện tại).
- `orders[]` + `orderDetail` (trạng thái tracker).
- Data fetching: danh mục, chi tiết SP, gợi ý/liên quan, tìm kiếm (debounce), đơn hàng, tồn kho theo size.

## Assets
- **Ảnh**: KHÔNG kèm ảnh thật. Trong prototype dùng component `<image-slot>` làm placeholder (ảnh hero, campaign, ảnh sản phẩm, avatar, ảnh review). Trong codebase, thay bằng `<img>`/`next/image` lấy từ CDN sản phẩm (routine.vn dùng `media.routine.vn`). Ảnh SP tỷ lệ 3:4.
- **Icon**: prototype dùng glyph/emoji tạm (⌂ ▦ ⌕ ♡ ◔ 🛍 ★ ← ✕ …). Thay bằng bộ icon của codebase (Lucide/Heroicons/SF Symbols). Sao rating, tim wishlist, tracker dùng icon vector.
- **Font**: Bricolage Grotesque + Archivo (Google Fonts) — self-host hoặc dùng `next/font`.
- **Logo**: chữ "ROUTINE" (không có file logo; dùng logo thật của thương hiệu khi triển khai).

## Files
- `Routine Wireframe.dc.html` — wireframe web desktop (12 trang, low-fi, badge 01–12 khớp mobile).
- `Routine Mobile Hi-fi.dc.html` — mockup mobile (12 màn, hi-fi). Đọc inline styles để lấy giá trị chính xác; data mẫu nằm trong class `Component.renderVals()`.
- `image-slot.js` — web component placeholder ảnh (chỉ phục vụ prototype, không cần port).

> README này tự đủ để triển khai. Khi cần số đo/màu chính xác, mở file `.dc.html` tương ứng và đọc trực tiếp thuộc tính `style` inline của phần tử.
