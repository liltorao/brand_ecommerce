"use client"

import { useParams, useRouter } from "next/navigation"
import { useState } from "react"

// Expanded search field (wireframe screen 07 header). Controlled input that
// navigates to `/search?q=...` on submit — results/suggestions are rendered
// server-side by SearchTemplate based on the `q` URL param (SSR-friendly,
// shareable, no client-side product fetching needed).
export default function SearchInput({ defaultValue }: { defaultValue?: string }) {
  const router = useRouter()
  const { countryCode } = useParams()
  const [value, setValue] = useState(defaultValue ?? "")

  const navigate = (query: string) => {
    const trimmed = query.trim()
    router.push(`/${countryCode}/search${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ""}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(value)
  }

  const handleClear = () => {
    setValue("")
    navigate("")
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-[46px] items-center gap-2.5 rounded-[12px] border border-ink bg-paper px-4 text-sm"
    >
      <span className="text-muted" aria-hidden>
        ⌕
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tìm sản phẩm, danh mục..."
        className="flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
        autoFocus
        data-testid="search-input"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xoá tìm kiếm"
          className="text-muted hover:text-ink transition-colors"
        >
          ✕
        </button>
      )}
    </form>
  )
}
