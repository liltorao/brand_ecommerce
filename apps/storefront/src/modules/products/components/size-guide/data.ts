import { HttpTypes } from "@medusajs/types"

export type SizeChartRow = {
  size: string
  chest: number // vòng ngực (cm)
  length: number // dài áo (cm)
  shoulder: number // rộng vai (cm)
}

export type SizeChart = {
  label: string
  rows: SizeChartRow[]
}

// Reference sizing tables per garment type (áo phông/hoodie/sơ mi) — standard
// VN apparel measurements used as a general fit guide. Actual product
// measurements can vary ±1-2cm; the guide notes this explicitly rather than
// asserting exact per-SKU figures we don't have.
const SIZE_CHARTS: Record<"tshirt" | "hoodie" | "shirt", SizeChart> = {
  tshirt: {
    label: "Áo phông / Áo thun",
    rows: [
      { size: "S", chest: 92, length: 66, shoulder: 42 },
      { size: "M", chest: 98, length: 69, shoulder: 44 },
      { size: "L", chest: 104, length: 72, shoulder: 46 },
      { size: "XL", chest: 110, length: 75, shoulder: 48 },
    ],
  },
  hoodie: {
    label: "Hoodie / Áo nỉ",
    rows: [
      { size: "S", chest: 100, length: 68, shoulder: 44 },
      { size: "M", chest: 106, length: 71, shoulder: 46 },
      { size: "L", chest: 112, length: 74, shoulder: 48 },
      { size: "XL", chest: 118, length: 77, shoulder: 50 },
    ],
  },
  shirt: {
    label: "Áo sơ mi",
    rows: [
      { size: "S", chest: 96, length: 70, shoulder: 43 },
      { size: "M", chest: 102, length: 73, shoulder: 45 },
      { size: "L", chest: 108, length: 76, shoulder: 47 },
      { size: "XL", chest: 114, length: 79, shoulder: 49 },
    ],
  },
}

export const HOW_TO_MEASURE = [
  {
    title: "Vòng ngực",
    detail:
      "Đo quanh phần rộng nhất của ngực, giữ thước đo song song với mặt sàn.",
  },
  {
    title: "Dài áo",
    detail: "Đo từ điểm cao nhất của vai xuống hết gấu áo.",
  },
  {
    title: "Rộng vai",
    detail: "Đo khoảng cách giữa hai đầu vai, đo mặt sau áo.",
  },
]

// Infer the closest chart from the product's category names + title — the
// demo catalogue has no dedicated "garment type" taxonomy field, so this is a
// best-effort keyword match with a t-shirt fallback (most common item).
export const getSizeChart = (product: HttpTypes.StoreProduct): SizeChart => {
  const haystack = [
    product.title,
    ...(product.categories ?? []).map((c) => c.name),
  ]
    .join(" ")
    .toLowerCase()

  if (/t-shirt|tshirt|áo thun|\btee\b/.test(haystack)) {
    return SIZE_CHARTS.tshirt
  }

  if (/hoodie|sweatshirt|áo nỉ/.test(haystack)) {
    return SIZE_CHARTS.hoodie
  }

  if (/shirt|sơ mi|so mi/.test(haystack)) {
    return SIZE_CHARTS.shirt
  }

  return SIZE_CHARTS.tshirt
}
