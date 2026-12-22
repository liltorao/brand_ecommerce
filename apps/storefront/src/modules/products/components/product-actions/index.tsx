"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { flyToTarget } from "@lib/util/fly-to-target"
import { getProductPrice } from "@lib/util/get-product-price"
import { isSizeOption } from "@lib/util/product-options"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import SizeGuide from "@modules/products/components/size-guide"
import { VariantPrice } from "types/global"
import isEqual from "lodash/isEqual"
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import MobileActions from "./mobile-actions"
import OptionSelect from "./option-select"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  // The free-shipping threshold written short ("500K"), set in admin.
  freeShippingLabel: string
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const isVariantInStock = (variant: HttpTypes.StoreProductVariant): boolean => {
  if (!variant.manage_inventory) return true
  if (variant.allow_backorder) return true
  return (variant.inventory_quantity ?? 0) > 0
}

// Price block: quiet sans price directly under the title; a sale shows the
// accent price, the struck original and the discount badge.
const PriceBlock = ({ price }: { price: VariantPrice | null }) => {
  if (!price) {
    return <div className="h-6 w-32 bg-surface animate-pulse" />
  }

  const isSale = price.price_type === "sale"

  return (
    <div className="flex items-baseline gap-3 flex-wrap">
      <span
        className={clx(
          "text-base tracking-[0.02em]",
          isSale ? "text-accent" : "text-ink"
        )}
        data-testid="product-price"
        data-value={price.calculated_price_number}
      >
        {price.calculated_price}
      </span>
      {isSale && (
        <>
          <span
            className="text-sm text-muted line-through"
            data-testid="original-product-price"
          >
            {price.original_price}
          </span>
          <span className="badge-sale">-{price.percentage_diff}%</span>
        </>
      )}
    </div>
  )
}

export default function ProductActions({
  product,
  disabled,
  freeShippingLabel,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [isBuyingNow, setIsBuyingNow] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const countryCode = useParams().countryCode as string

  // If there is only 1 variant, preselect the options
  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  const setOptionValue = (optionId: string, value: string) => {
    setActionError(null)
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant, isValidVariant])

  const inStock = useMemo(() => {
    if (!selectedVariant) return false
    return isVariantInStock(selectedVariant)
  }, [selectedVariant])

  // Reset quantity if it exceeds newly-selected variant's stock.
  useEffect(() => {
    if (selectedVariant?.manage_inventory && !selectedVariant.allow_backorder) {
      const max = selectedVariant.inventory_quantity ?? 0
      setQuantity((q) => Math.min(Math.max(q, 1), Math.max(max, 1)))
    }
  }, [selectedVariant])

  // Is a given value for `optionId` sold out, considering the options
  // already chosen for every *other* option (partial-match across variants).
  const isValueDisabled = (optionId: string, value: string): boolean => {
    const candidate = { ...options, [optionId]: value }

    const matchingVariants = (product.variants ?? []).filter((v) => {
      const variantOptions = optionsAsKeymap(v.options) ?? {}
      return Object.entries(candidate).every(
        ([key, val]) => !val || variantOptions[key] === val
      )
    })

    if (!matchingVariants.length) {
      return false
    }

    return !matchingVariants.some(isVariantInStock)
  }

  const actionsRef = useRef<HTMLDivElement>(null)
  const inView = useIntersection(actionsRef, "0px")

  const maxQuantity =
    selectedVariant?.manage_inventory && !selectedVariant.allow_backorder
      ? Math.max(selectedVariant.inventory_quantity ?? 0, 1)
      : 99

  const canPurchase =
    inStock && !!selectedVariant && !disabled && !!isValidVariant

  const handleAddToCart = async (source?: HTMLElement | null) => {
    if (!selectedVariant?.id) return

    setActionError(null)
    setIsAdding(true)

    // Fly the product image into the cart icon (replaces the old toast). Fired
    // before the request so it tracks the tap, not the network round-trip.
    flyToTarget(
      "cart",
      source,
      product.thumbnail || product.images?.[0]?.url
    )

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Không thể thêm sản phẩm vào giỏ. Vui lòng thử lại."
      )
    } finally {
      setIsAdding(false)
    }
  }

  const handleBuyNow = async () => {
    if (!selectedVariant?.id) return

    setActionError(null)
    setIsBuyingNow(true)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })
      router.push(`/${countryCode}/checkout?step=address`)
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Không thể mua ngay. Vui lòng thử lại."
      )
      setIsBuyingNow(false)
    }
  }

  const price = getProductPrice({
    product,
    variantId: selectedVariant?.id,
  })
  const selectedPrice = selectedVariant
    ? price.variantPrice
    : price.cheapestPrice

  const isMultiVariant = (product.variants?.length ?? 0) > 1
  // The size-guide link sits in the size row; products without a visible
  // size option still get it on a line of its own.
  const hasSizeOption =
    isMultiVariant &&
    (product.options ?? []).some((o) => isSizeOption(o.title ?? ""))

  return (
    <>
      <div className="flex flex-col gap-y-5" ref={actionsRef}>
        <PriceBlock price={selectedPrice} />

        {isMultiVariant && (
          <div className="flex flex-col gap-y-5">
            {(product.options || []).map((option) => (
              <OptionSelect
                key={option.id}
                option={option}
                current={options[option.id]}
                updateOption={setOptionValue}
                title={option.title ?? ""}
                disabled={!!disabled || isAdding || isBuyingNow}
                isValueDisabled={(value) => isValueDisabled(option.id, value)}
                aside={
                  isSizeOption(option.title ?? "") ? (
                    <SizeGuide product={product} />
                  ) : undefined
                }
                data-testid="product-options"
              />
            ))}
          </div>
        )}

        {!hasSizeOption && (
          <div>
            <SizeGuide product={product} />
          </div>
        )}

        <button
          type="button"
          onClick={(e) => handleAddToCart(e.currentTarget)}
          disabled={!canPurchase || isAdding || isBuyingNow}
          className="btn-primary w-full disabled:opacity-40 disabled:pointer-events-none"
          data-testid="add-product-button"
        >
          {isAdding
            ? "Đang thêm…"
            : !selectedVariant
            ? "Chọn phân loại"
            : !inStock
            ? "Hết hàng"
            : "Thêm vào giỏ"}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex items-center justify-between h-[52px] w-[120px] shrink-0 border border-line-strong px-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Giảm số lượng"
              className="text-lg text-ink disabled:text-faint disabled:cursor-not-allowed"
            >
              −
            </button>
            <span
              className="text-sm text-ink"
              data-testid="quantity"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              disabled={quantity >= maxQuantity}
              aria-label="Tăng số lượng"
              className="text-lg text-ink disabled:text-faint disabled:cursor-not-allowed"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!canPurchase || isAdding || isBuyingNow}
            className="btn-outline flex-1 !px-4 disabled:opacity-40 disabled:pointer-events-none"
            data-testid="buy-now-button"
          >
            {isBuyingNow ? "Đang xử lý…" : "Mua ngay"}
          </button>
        </div>

        {actionError && (
          <p className="text-xs text-accent" role="alert">
            {actionError}
          </p>
        )}

        <p className="text-[11px] uppercase tracking-[0.1em] text-muted">
          Freeship đơn từ {freeShippingLabel} · Đổi trả trong 30 ngày
        </p>

        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          isValueDisabled={isValueDisabled}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding || isBuyingNow}
        />
      </div>
    </>
  )
}
