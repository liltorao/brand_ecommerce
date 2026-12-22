"use client"

import { Dialog, Transition } from "@headlessui/react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Fragment, useCallback, useState } from "react"

import { buildSearchParams } from "@modules/store/utils/search-params"
import RefinementList, {
  type CategoryLink,
} from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

// Mobile filter/sort control (design_handoff hi-fi screen 02): a split
// "Bộ lọc | Sắp xếp" bar + active-filter chips, opening a bottom sheet that
// reuses the desktop RefinementList. Mobile-only; the rail shows inline on
// desktop. Keeps all state in the URL like the rest of the PLP.
type MobileFilterBarProps = {
  count: number
  sortBy: SortOptions
  categories?: CategoryLink[]
  activeCategoryHref?: string
  sizes: string[]
  colors: string[]
  priceMin: number
  priceMax: number
  selectedSizes: string[]
  selectedColors: string[]
  selectedMinPrice?: number
  selectedMaxPrice?: number
}

const MobileFilterBar = (props: MobileFilterBarProps) => {
  const {
    count,
    selectedSizes,
    selectedColors,
    selectedMinPrice,
    selectedMaxPrice,
  } = props

  const [open, setOpen] = useState(false)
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

  const activeChips = [
    ...selectedColors.map((c) => ({ key: `c-${c}`, label: c, remove: () => setParams({ color: selectedColors.filter((v) => v !== c) }) })),
    ...selectedSizes.map((s) => ({ key: `s-${s}`, label: s, remove: () => setParams({ size: selectedSizes.filter((v) => v !== s) }) })),
  ]
  const hasPrice = selectedMinPrice !== undefined || selectedMaxPrice !== undefined

  return (
    <div className="small:hidden">
      {/* Split filter | sort bar */}
      <div className="flex items-stretch border-y border-line text-[12.5px] font-semibold text-ink">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex flex-1 items-center justify-center gap-2 border-r border-line py-3"
        >
          <span aria-hidden>⚙</span> Bộ lọc
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex flex-1 items-center justify-center gap-2 py-3"
        >
          <span aria-hidden>↕</span> Sắp xếp
        </button>
      </div>

      {/* Count + active chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 pt-3.5 pb-1">
        <span className="shrink-0 text-xs font-medium text-muted">{count} sản phẩm</span>
        <span className="flex-1" />
        {activeChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={chip.remove}
            className="flex shrink-0 items-center gap-1.5 rounded-none bg-ink px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            {chip.label} <span aria-hidden>✕</span>
          </button>
        ))}
        {hasPrice && (
          <button
            type="button"
            onClick={() => setParams({ minPrice: undefined, maxPrice: undefined })}
            className="flex shrink-0 items-center gap-1.5 rounded-none bg-ink px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            Giá <span aria-hidden>✕</span>
          </button>
        )}
      </div>

      {/* Bottom sheet */}
      <Transition show={open} as={Fragment}>
        <Dialog onClose={() => setOpen(false)} className="relative z-[60]">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-ink/40" aria-hidden />
          </Transition.Child>
          <div className="fixed inset-x-0 bottom-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-250"
              enterFrom="translate-y-full"
              enterTo="translate-y-0"
              leave="ease-in duration-200"
              leaveFrom="translate-y-0"
              leaveTo="translate-y-full"
            >
              <Dialog.Panel className="max-h-[85vh] overflow-y-auto rounded-t-2xl bg-paper px-5 pb-[calc(env(safe-area-inset-bottom)+16px)]">
                <div className="sticky top-0 -mx-5 flex items-center justify-between border-b border-line bg-paper px-5 py-3.5">
                  <Dialog.Title className="font-display text-base font-normal text-ink">
                    Bộ lọc &amp; Sắp xếp
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Đóng"
                    className="text-xl text-ink"
                  >
                    ✕
                  </button>
                </div>
                <RefinementList
                  sortBy={props.sortBy}
                  categories={props.categories}
                  activeCategoryHref={props.activeCategoryHref}
                  sizes={props.sizes}
                  colors={props.colors}
                  priceMin={props.priceMin}
                  priceMax={props.priceMax}
                  selectedSizes={selectedSizes}
                  selectedColors={selectedColors}
                  selectedMinPrice={selectedMinPrice}
                  selectedMaxPrice={selectedMaxPrice}
                  showSort
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-primary mt-2 w-full"
                >
                  Xem {count} sản phẩm
                </button>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </div>
  )
}

export default MobileFilterBar
