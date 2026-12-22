"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"
import type { CSSProperties } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { colorSwatchHex } from "@modules/products/components/product-actions/color-map"
import { buildSearchParams } from "@modules/store/utils/search-params"

import PriceRange from "./price-range"
import SortProducts, { SortOptions } from "./sort-products"

export type CategoryLink = {
  id: string
  name: string
  href: string
}

type RefinementListProps = {
  sortBy: SortOptions
  categories?: CategoryLink[]
  activeCategoryHref?: string
  sizes?: string[]
  colors?: string[]
  priceMin?: number
  priceMax?: number
  selectedSizes?: string[]
  selectedColors?: string[]
  selectedMinPrice?: number
  selectedMaxPrice?: number
  showSort?: boolean
  "data-testid"?: string
}

const currencyFormat = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(value))

// Colour names are Vietnamese ("Đỏ đô"), which CSS cannot read, so the dot
// uses the same name → hex map as the product page. Unknown names fall back to
// the raw value in case it is already a CSS colour.
const colorSwatchStyle = (value: string): CSSProperties => ({
  backgroundColor: colorSwatchHex(value) ?? value.toLowerCase(),
})

// Left filter rail: DANH MỤC / KÍCH CỠ /
// MÀU SẮC / KHOẢNG GIÁ. Size/color options come from `facets` computed
// server-side in lib/data/products.ts (see comment there for why they're
// derived in-memory rather than via a server-side filter param). All
// selections round-trip through the URL so the listing stays SSR/shareable.
const RefinementList = ({
  sortBy,
  categories = [],
  activeCategoryHref,
  sizes = [],
  colors = [],
  priceMin = 0,
  priceMax = 0,
  selectedSizes = [],
  selectedColors = [],
  selectedMinPrice,
  selectedMaxPrice,
  showSort = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const setParams = useCallback(
    (updates: Parameters<typeof buildSearchParams>[1]) => {
      const query = buildSearchParams(searchParams, updates)
      router.push(query ? `${pathname}?${query}` : pathname)
    },
    [pathname, router, searchParams]
  )

  const toggleValue = (
    key: "size" | "color",
    current: string[],
    value: string
  ) => {
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    setParams({ [key]: next })
  }

  const hasActiveFilters =
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    selectedMinPrice !== undefined ||
    selectedMaxPrice !== undefined

  return (
    <div
      className="flex flex-col gap-6 py-4 small:w-[220px] small:shrink-0"
      data-testid={dataTestId}
    >
      {showSort && (
        <div className="small:hidden">
          <SortProducts
            sortBy={sortBy}
            setQueryParams={(name, value) => setParams({ [name]: value })}
          />
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={() =>
            setParams({
              size: [],
              color: [],
              minPrice: undefined,
              maxPrice: undefined,
            })
          }
          className="self-start text-[11px] font-semibold uppercase tracking-wide text-accent hover:opacity-70 transition-opacity"
        >
          Xoá bộ lọc
        </button>
      )}

      {categories.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="border-b border-line-strong pb-1.5 text-xs font-bold tracking-wide text-ink">
            DANH MỤC
          </span>
          <ul className="flex flex-col gap-1.5 pt-1">
            {categories.map((c) => (
              <li key={c.id}>
                <LocalizedClientLink
                  href={c.href}
                  className={
                    c.href === activeCategoryHref
                      ? "block border-l-2 border-accent pl-2 text-sm font-semibold text-ink"
                      : "block border-l-2 border-transparent pl-2 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink"
                  }
                >
                  {c.name}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="border-b border-line-strong pb-1.5 text-xs font-bold tracking-wide text-ink">
            KÍCH CỠ
          </span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {sizes.map((size) => {
              const active = selectedSizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleValue("size", selectedSizes, size)}
                  aria-pressed={active}
                  className={
                    active
                      ? "flex h-[30px] min-w-[36px] items-center justify-center rounded-none bg-ink px-2 text-[11px] font-semibold text-white"
                      : "flex h-[30px] min-w-[36px] items-center justify-center rounded-none border border-line-strong px-2 text-[11px] font-semibold text-ink hover:border-ink transition-colors"
                  }
                >
                  {size}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {colors.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="border-b border-line-strong pb-1.5 text-xs font-bold tracking-wide text-ink">
            MÀU SẮC
          </span>
          <div className="flex flex-wrap gap-2 pt-1">
            {colors.map((color) => {
              const active = selectedColors.includes(color)
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleValue("color", selectedColors, color)}
                  aria-pressed={active}
                  aria-label={color}
                  title={color}
                  style={colorSwatchStyle(color)}
                  className={
                    active
                      ? "h-[22px] w-[22px] rounded-full ring-2 ring-offset-2 ring-ink border border-line-strong transition-all"
                      : "h-[22px] w-[22px] rounded-full border border-line-strong transition-all hover:ring-1 hover:ring-offset-2 hover:ring-line-strong"
                  }
                />
              )
            })}
          </div>
        </div>
      )}

      {priceMax > priceMin && (
        <div className="flex flex-col gap-2">
          <span className="border-b border-line-strong pb-1.5 text-xs font-bold tracking-wide text-ink">
            KHOẢNG GIÁ
          </span>
          <div className="pt-2">
            <PriceRange
              min={priceMin}
              max={priceMax}
              selectedMin={selectedMinPrice}
              selectedMax={selectedMaxPrice}
              formatValue={currencyFormat}
              onCommit={(min, max) =>
                setParams({ minPrice: min, maxPrice: max })
              }
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default RefinementList
export { type SortOptions } from "./sort-products"
