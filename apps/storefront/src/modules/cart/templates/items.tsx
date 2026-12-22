import repeat from "@lib/util/repeat"
import { FREE_SHIPPING_THRESHOLD } from "@lib/util/free-shipping"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"


type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  const totalItems = items?.reduce((acc, item) => acc + item.quantity, 0) || 0
  // The backend rule compares item_total (items after discounts), so the
  // progress bar must use the same figure.
  const subtotal = cart?.item_total ?? 0
  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0)
  const progress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100)

  return (
    <div className="flex flex-col gap-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-ink">
          Giỏ hàng của bạn{" "}
          <span className="text-muted font-normal">({totalItems} sản phẩm)</span>
        </h1>
      </div>

      {cart && (
        <div className="flex flex-col gap-2 bg-surface rounded-none px-4 py-3">
          {remaining > 0 ? (
            <span className="text-xs text-ink">
              Mua thêm{" "}
              <span className="font-semibold text-accent">
                {convertToLocale({
                  amount: remaining,
                  currency_code: cart.currency_code,
                })}
              </span>{" "}
              để được miễn phí vận chuyển
            </span>
          ) : (
            <span className="text-xs font-semibold text-accent">
              Đơn hàng của bạn được miễn phí vận chuyển
            </span>
          )}
          <div className="h-1.5 w-full rounded-full bg-line overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-y-3">
        {items
          ? items
            .sort((a, b) => {
              return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
            })
            .map((item) => {
              return (
                <Item
                  key={item.id}
                  item={item}
                  currencyCode={cart?.currency_code as string}
                />
              )
            })
          : repeat(3).map((i) => {
            return (
              <div
                key={i}
                className="animate-pulse bg-surface h-[128px] rounded-none w-full"
              />
            )
          })}
      </div>
    </div>
  )
}

export default ItemsTemplate
