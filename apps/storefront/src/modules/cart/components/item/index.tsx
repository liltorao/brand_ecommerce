"use client"

import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import X from "@modules/common/icons/x"
import Image from "next/image"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

const MAX_QUANTITY = 10

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    if (quantity < 1 || quantity > MAX_QUANTITY) return
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .catch((err) => {
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const handleRemove = async () => {
    setError(null)
    setRemoving(true)

    await deleteLineItem(item.id).catch((err) => {
      setError(err instanceof Error ? err.message : String(err))
      setRemoving(false)
    })
  }

  const unitPrice = item.unit_price ?? 0
  const total = item.total ?? item.unit_price * item.quantity
  const originalTotal = item.original_total ?? total
  const hasDiscount = total < originalTotal

  const price = convertToLocale({ amount: total, currency_code: currencyCode })
  const originalPrice = convertToLocale({
    amount: originalTotal,
    currency_code: currencyCode,
  })

  if (type === "preview") {
    return (
      <div
        className="flex gap-x-3 py-3 items-center border-b border-line last:border-0"
        data-testid="product-row"
      >
        <div className="w-12 h-[60px] relative flex-none rounded-[8px] overflow-hidden bg-surface">
          {item.thumbnail && (
            <Image
              src={item.thumbnail}
              alt={item.product_title || ""}
              fill
              sizes="48px"
              className="object-cover object-center"
            />
          )}
        </div>
        <div className="flex-1 flex flex-col gap-0.5 min-w-0">
          <span className="text-xs text-ink line-clamp-1">
            {item.product_title}
          </span>
          <span className="text-[11px] text-muted">
            {item.variant?.title} · x{item.quantity}
          </span>
        </div>
        <span className="text-xs font-bold text-ink shrink-0">{price}</span>
      </div>
    )
  }

  return (
    <div
      className="flex gap-3.5 p-3.5 bg-paper rounded-[14px] border border-line items-center"
      data-testid="product-row"
    >
      <LocalizedClientLink
        href={ROUTES.product(item.product_handle!)}
        className="w-20 h-[100px] relative flex-none rounded-[10px] overflow-hidden bg-surface"
      >
        {item.thumbnail ? (
          <Image
            src={item.thumbnail}
            alt={item.product_title || ""}
            fill
            sizes="80px"
            className="object-cover object-center"
          />
        ) : null}
      </LocalizedClientLink>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <LocalizedClientLink
          href={ROUTES.product(item.product_handle!)}
          className="text-sm font-medium text-ink hover:underline line-clamp-2"
        >
          {item.product_title}
        </LocalizedClientLink>
        {item.variant?.title && (
          <span className="text-xs text-muted">{item.variant.title}</span>
        )}
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-sm text-accent">{price}</span>
          {hasDiscount && (
            <span className="text-xs text-faint line-through">
              {originalPrice}
            </span>
          )}
        </div>

        <ErrorMessage error={error} data-testid="product-error-message" />
      </div>

      {/* Quantity stepper */}
      <div className="flex items-center justify-between gap-2 h-[34px] px-1 rounded-full border border-line-strong flex-none w-24">
        <button
          type="button"
          onClick={() => changeQuantity(item.quantity - 1)}
          disabled={item.quantity <= 1 || updating || removing}
          className="w-7 h-7 flex items-center justify-center text-ink disabled:opacity-30 transition-opacity"
          aria-label="Giảm số lượng"
        >
          −
        </button>
        <span className="text-sm font-semibold text-ink w-4 text-center">
          {updating ? <Spinner className="w-3.5 h-3.5 mx-auto" /> : item.quantity}
        </span>
        <button
          type="button"
          onClick={() => changeQuantity(item.quantity + 1)}
          disabled={item.quantity >= MAX_QUANTITY || updating || removing}
          className="w-7 h-7 flex items-center justify-center text-ink disabled:opacity-30 transition-opacity"
          aria-label="Tăng số lượng"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={handleRemove}
        disabled={removing}
        className="w-8 h-8 flex items-center justify-center text-muted hover:text-accent transition-colors flex-none disabled:opacity-40"
        aria-label="Xóa sản phẩm"
        data-testid="delete-button"
      >
        {removing ? <Spinner className="w-4 h-4" /> : <X size={16} />}
      </button>
    </div>
  )
}

export default Item
