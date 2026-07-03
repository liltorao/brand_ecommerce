import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"

type ItemsTemplateProps = {
  cart: HttpTypes.StoreCart
}

const ItemsPreviewTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart.items
  const hasOverflow = items && items.length > 4

  return (
    <div
      className={
        hasOverflow
          ? "pl-[1px] overflow-y-scroll overflow-x-hidden no-scrollbar max-h-[420px]"
          : ""
      }
      data-testid="items-table"
    >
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
                  type="preview"
                  currencyCode={cart.currency_code}
                />
              )
            })
        : repeat(3).map((i) => (
            <div key={i} className="animate-pulse bg-surface h-[66px] rounded-[8px] my-2" />
          ))}
    </div>
  )
}

export default ItemsPreviewTemplate
