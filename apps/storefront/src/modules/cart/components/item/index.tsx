"use client"

import { Text, clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    if (quantity < 1 || quantity > maxQuantity) return
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const maxQtyFromInventory = 10
  const maxQuantity = item.variant?.manage_inventory ? 10 : maxQtyFromInventory

  if (type === "preview") {
    return (
      <div className="flex gap-x-4 py-3 items-center border-b border-slate-100 last:border-0" data-testid="product-row">
        <div className="w-16 h-16 relative flex-shrink-0">
          <LocalizedClientLink href={`/products/${item.product_handle}`}>
            <Thumbnail thumbnail={item.thumbnail} size="square" className="rounded-xl overflow-hidden border border-slate-100" />
          </LocalizedClientLink>
        </div>
        <div className="flex flex-col flex-grow text-left">
          <Text className="text-sm font-semibold text-slate-900 line-clamp-1">{item.product_title}</Text>
          <LineItemOptions variant={item.variant} className="text-xs text-slate-500 mt-0.5" />
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs font-medium text-slate-500">{item.quantity}x</span>
            <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col small:flex-row gap-5 p-5 bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.08)] hover:border-slate-200 transition-all duration-300" data-testid="product-row">
      {/* Product Image */}
      <div className="w-28 h-28 relative flex-shrink-0 mx-auto small:mx-0">
        <LocalizedClientLink href={`/products/${item.product_handle}`} className="w-full h-full block group">
          <Thumbnail thumbnail={item.thumbnail} size="square" className="rounded-2xl overflow-hidden object-cover border border-slate-100 bg-slate-50 group-hover:scale-105 transition-transform duration-300" />
        </LocalizedClientLink>
      </div>

      {/* Product Details */}
      <div className="flex flex-col flex-grow text-left justify-between py-1">
        <div>
          <LocalizedClientLink href={`/products/${item.product_handle}`} className="text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors duration-200">
            {item.product_title}
          </LocalizedClientLink>
          <LineItemOptions variant={item.variant} className="text-xs text-slate-500 mt-1" />
        </div>

        {/* Action controls (Quantity + Delete) */}
        <div className="flex items-center gap-x-6 mt-4 small:mt-0">
          <div className="flex items-center border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden h-10 px-1">
            <button
              onClick={() => changeQuantity(item.quantity - 1)}
              disabled={item.quantity <= 1 || updating}
              className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-xl disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"/></svg>
            </button>
            <span className="w-10 text-center text-sm font-bold text-slate-800">
              {updating ? <Spinner className="w-4 h-4 text-blue-500 animate-spin mx-auto" /> : item.quantity}
            </span>
            <button
              onClick={() => changeQuantity(item.quantity + 1)}
              disabled={item.quantity >= maxQuantity || updating}
              className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-xl disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>

          <DeleteButton id={item.id} className="text-slate-400 hover:text-red-500 transition-colors">
            <span className="ml-1 text-sm font-medium">Xóa</span>
          </DeleteButton>
        </div>

        <ErrorMessage error={error} data-testid="product-error-message" />
      </div>

      {/* Prices */}
      <div className="flex flex-row small:flex-col justify-between small:justify-center items-center small:items-end flex-shrink-0 border-t small:border-t-0 border-slate-100 pt-4 small:pt-0 mt-4 small:mt-0">
        <span className="text-sm text-slate-400 small:hidden font-medium">Thành tiền</span>
        <div className="flex flex-col items-end">
          <LineItemPrice item={item} style="tight" className="text-xl font-black text-slate-900 tracking-tight" currencyCode={currencyCode} />
          {item.quantity > 1 && (
            <span className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1">
              <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} /> <span>/ sản phẩm</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default Item
