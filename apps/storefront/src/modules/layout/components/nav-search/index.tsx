"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"

import { searchProductsSuggestions } from "@lib/data/products"
import type { SearchSuggestion } from "@lib/data/products"
import { ROUTES } from "@lib/routes"
import { convertToLocale } from "@lib/util/money"
import { MagnifyingGlass, XMark } from "@medusajs/icons"

// Header typeahead search (wireframe screen 01): a real inline search that
// fetches product suggestions as you type and shows them in a dropdown — no
// jump to a separate search page just to see matches. Enter (or "Xem tất cả")
// still opens the full /search?q= results page; clicking a suggestion goes
// straight to the PDP. Suggestions come from a server action so the publishable
// key stays server-side (per project SDK rule).
const DEBOUNCE_MS = 220
const MIN_CHARS = 2

const NavSearch = () => {
  const router = useRouter()
  const { countryCode } = useParams()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [value, setValue] = useState("")
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const cc = typeof countryCode === "string" ? countryCode : ""

  // Debounced suggestion fetch. A request token guards against out-of-order
  // responses (a slower earlier keystroke resolving after a later one).
  useEffect(() => {
    const trimmed = value.trim()
    if (trimmed.length < MIN_CHARS) {
      setSuggestions([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const results = await searchProductsSuggestions({
          query: trimmed,
          countryCode: cc,
        })
        if (!cancelled) {
          setSuggestions(results)
          setActiveIndex(-1)
        }
      } catch {
        if (!cancelled) {
          setSuggestions([])
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [value, cc])

  // Close on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  const goToSearch = (q: string) => {
    const trimmed = q.trim()
    const base = cc ? `/${cc}/search` : "/search"
    router.push(trimmed ? `${base}?q=${encodeURIComponent(trimmed)}` : base)
    setOpen(false)
    inputRef.current?.blur()
  }

  const goToProduct = (handle: string) => {
    router.push(cc ? `/${cc}${ROUTES.product(handle)}` : ROUTES.product(handle))
    setOpen(false)
    inputRef.current?.blur()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        goToProduct(suggestions[activeIndex].handle)
      } else {
        goToSearch(value)
      }
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  const showDropdown =
    open && value.trim().length >= MIN_CHARS

  return (
    <div
      ref={containerRef}
      className="relative hidden small:block w-[150px] medium:w-[190px] large:w-[220px]"
    >
      {/* Underlined field: no box, just a hairline that darkens on focus (the
          input suppresses the global focus-visible ring via
          focus-visible:shadow-none; the underline carries the focus state). */}
      <div
        className={`flex h-8 flex-row-reverse items-center gap-2 border-b text-[12px] uppercase tracking-[0.1em] transition-colors duration-200 ${
          showDropdown
            ? "border-ink"
            : "border-line-strong hover:border-ink focus-within:border-ink"
        }`}
      >
        <button
          type="button"
          aria-label="Tìm kiếm"
          onClick={() => goToSearch(value)}
          className="shrink-0 text-muted transition-colors hover:text-ink"
        >
          <MagnifyingGlass className="h-[17px] w-[17px]" />
        </button>
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Tìm kiếm"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="nav-search-suggestions"
          className="flex-1 min-w-0 bg-transparent normal-case tracking-normal text-ink placeholder:uppercase placeholder:tracking-[0.1em] placeholder:text-muted outline-none focus:outline-none focus-visible:shadow-none [&::-webkit-search-cancel-button]:hidden"
          data-testid="nav-search-input"
        />
        {value && (
          <button
            type="button"
            aria-label="Xoá"
            onClick={() => {
              setValue("")
              setSuggestions([])
              inputRef.current?.focus()
            }}
            className="shrink-0 rounded-full p-0.5 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <XMark className="h-[15px] w-[15px]" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id="nav-search-suggestions"
          role="listbox"
          className="absolute right-0 top-[calc(100%+12px)] z-50 w-[340px] overflow-hidden border border-line bg-paper normal-case tracking-normal shadow-lg"
        >
          {loading && suggestions.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-muted">
              Đang tìm…
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-muted">
              Không có gợi ý cho &quot;{value.trim()}&quot;
            </div>
          ) : (
            <ul className="max-h-[360px] overflow-y-auto py-1.5">
              {suggestions.map((s, i) => (
                <li key={s.id} role="option" aria-selected={i === activeIndex}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={() => goToProduct(s.handle)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                      i === activeIndex ? "bg-surface" : "hover:bg-surface"
                    }`}
                  >
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-none bg-surface">
                      {s.thumbnail && (
                        <Image
                          src={s.thumbnail}
                          alt={s.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">
                        {s.title}
                      </span>
                      {s.price !== null && (
                        <span className="block text-xs text-muted">
                          {convertToLocale({
                            amount: s.price,
                            currency_code: s.currencyCode,
                          })}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => goToSearch(value)}
            className="flex w-full items-center justify-between border-t border-line px-4 py-2.5 text-left text-xs font-semibold text-ink transition-colors hover:bg-surface"
          >
            <span>
              Xem tất cả kết quả cho &quot;{value.trim()}&quot;
            </span>
            <span aria-hidden>→</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default NavSearch
