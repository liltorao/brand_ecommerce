// Vietnam's 34 provincial-level units (6 centrally-governed cities + 28
// provinces) per Resolution 202/2025/QH15, effective 1 July 2025. Cities are
// listed first, then provinces alphabetically. Used for the shipping/billing
// address "Tỉnh/Thành phố" dropdown so stored addresses stay consistent.
export const VN_PROVINCES: string[] = [
  // Thành phố trực thuộc trung ương
  "Hà Nội",
  "Hải Phòng",
  "Huế",
  "Đà Nẵng",
  "TP. Hồ Chí Minh",
  "Cần Thơ",
  // Tỉnh
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Tĩnh",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lâm Đồng",
  "Lạng Sơn",
  "Lào Cai",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
]

// Vietnamese mobile numbers: leading 0, then a carrier prefix (3/5/7/8/9) and
// 8 more digits — 10 digits total. Accepts an optional +84 international form.
export const VN_PHONE_PATTERN = "(0|\\+84)(3|5|7|8|9)[0-9]{8}"

export const VN_PHONE_TITLE =
  "Nhập số điện thoại di động hợp lệ, ví dụ 0901234567."
