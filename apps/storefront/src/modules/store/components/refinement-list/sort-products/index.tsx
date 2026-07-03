"use client"

export type SortOptions = "price_asc" | "price_desc" | "created_at"

type SortProductsProps = {
  sortBy: SortOptions
  setQueryParams: (name: string, value: SortOptions) => void
  "data-testid"?: string
}

const sortOptions: { value: SortOptions; label: string }[] = [
  { value: "created_at", label: "Mới nhất" },
  { value: "price_asc", label: "Giá: Thấp đến Cao" },
  { value: "price_desc", label: "Giá: Cao đến Thấp" },
]

// Toolbar sort control — styled native <select> to match the wireframe's
// "Sắp xếp: Mới nhất ▾" pill without building a custom popover (KISS).
const SortProducts = ({
  "data-testid": dataTestId,
  sortBy,
  setQueryParams,
}: SortProductsProps) => {
  return (
    <label className="relative flex h-[34px] items-center gap-1.5 rounded-[10px] border border-line-strong bg-paper px-3 text-xs text-ink transition-colors focus-within:border-ink hover:border-ink">
      <span className="text-muted">Sắp xếp:</span>
      <select
        value={sortBy}
        onChange={(e) =>
          setQueryParams("sortBy", e.target.value as SortOptions)
        }
        className="appearance-none bg-transparent pr-4 font-semibold text-ink outline-none"
        data-testid={dataTestId}
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-faint">▾</span>
    </label>
  )
}

export default SortProducts
