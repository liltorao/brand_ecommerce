"use client"

import { HttpTypes } from "@medusajs/types"
import { useState } from "react"
import ReviewsSection from "@modules/products/components/reviews-section"
import type { ProductReviewsResult } from "@lib/data/reviews"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

type ProductTabsWithReviews = ProductTabsProps & {
  reviewData?: ProductReviewsResult
}

type TabKey = "description" | "material" | "reviews"

const TABS: { key: TabKey; label: string }[] = [
  { key: "description", label: "Mô tả" },
  { key: "material", label: "Chất liệu" },
  { key: "reviews", label: "Đánh giá" },
]

// PDP tab strip (design_handoff wireframe screen 03): Mô tả / Chất liệu /
// Đánh giá, underline-active style. Simple local tab state — no need for a
// routed/URL-synced tab here.
const ProductTabs = ({ product, reviewData }: ProductTabsWithReviews) => {
  const [active, setActive] = useState<TabKey>("description")

  return (
    <div className="w-full">
      <div
        role="tablist"
        aria-label="Thông tin sản phẩm"
        className="flex gap-6 border-b border-line text-sm font-semibold"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={active === tab.key}
            onClick={() => setActive(tab.key)}
            className={`pb-3 -mb-px border-b-2 transition-colors ${
              active === tab.key
                ? "border-ink text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="pt-6">
        {active === "description" && <DescriptionTab product={product} />}
        {active === "material" && <MaterialTab product={product} />}
        {active === "reviews" && <ReviewsSection reviewData={reviewData} />}
      </div>
    </div>
  )
}

const DescriptionTab = ({ product }: ProductTabsProps) => {
  if (!product.description) {
    return (
      <p className="text-sm text-muted">Đang cập nhật mô tả sản phẩm.</p>
    )
  }

  return (
    <p className="text-sm text-ink whitespace-pre-line leading-relaxed max-w-2xl">
      {product.description}
    </p>
  )
}

const MaterialTab = ({ product }: ProductTabsProps) => {
  const rows: { label: string; value: string }[] = []

  if (product.material) {
    rows.push({ label: "Chất liệu", value: product.material })
  }
  if (product.origin_country) {
    rows.push({ label: "Xuất xứ", value: product.origin_country })
  }
  if (product.weight) {
    rows.push({ label: "Trọng lượng", value: `${product.weight}g` })
  }
  if (product.length && product.width && product.height) {
    rows.push({
      label: "Kích thước đóng gói",
      value: `${product.length} x ${product.width} x ${product.height} cm`,
    })
  }

  if (!rows.length) {
    return (
      <p className="text-sm text-muted">
        Thông tin chất liệu đang được cập nhật.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3 max-w-md">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex justify-between gap-4 text-sm border-b border-line pb-3"
        >
          <span className="text-muted">{row.label}</span>
          <span className="text-ink font-medium text-right">
            {row.value}
          </span>
        </div>
      ))}
      <p className="text-xs text-muted pt-1">
        Thông tin bảo quản tham khảo, vui lòng xem thêm trên nhãn mác sản
        phẩm.
      </p>
    </div>
  )
}

export default ProductTabs
