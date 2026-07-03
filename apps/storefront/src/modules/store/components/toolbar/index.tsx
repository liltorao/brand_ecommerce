"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import { buildSearchParams } from "@modules/store/utils/search-params"

import SortProducts, { SortOptions } from "../refinement-list/sort-products"

export const GRID_COLS = [3, 4] as const
export type GridCols = (typeof GRID_COLS)[number]

// Toolbar row above the filter rail + grid (wireframe screen 02): product
// count, sort dropdown, and a column-density toggle (comfy 3-col vs dense
// 4-col). Both controls round-trip through the URL like every other
// filter/sort control on the PLP.
export default function Toolbar({
  count,
  sortBy,
  cols,
}: {
  count: number
  sortBy: SortOptions
  cols: GridCols
}) {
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

  return (
    <div className="flex items-center justify-between gap-4 pb-4">
      <span className="text-[13px] font-semibold text-ink">
        {count} sản phẩm
      </span>
      <div className="flex items-center gap-2.5">
        <div className="hidden small:block">
          <SortProducts
            sortBy={sortBy}
            setQueryParams={(name, value) => setParams({ [name]: value })}
          />
        </div>
        {GRID_COLS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={cols === value}
            aria-label={value === 3 ? "Hiển thị 3 cột" : "Hiển thị 4 cột"}
            onClick={() => setParams({ cols: value, page: undefined })}
            className={
              cols === value
                ? "hidden h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-ink bg-surface text-sm text-ink small:flex"
                : "hidden h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-line-strong text-sm text-muted transition-colors hover:border-ink hover:text-ink small:flex"
            }
          >
            {value === 3 ? "▦" : "▤"}
          </button>
        ))}
      </div>
    </div>
  )
}
