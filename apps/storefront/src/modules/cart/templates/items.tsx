import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  const totalItems = items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <div className="flex flex-col gap-y-6">
      <div className="pb-4 border-b border-slate-200 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
          Giỏ Hàng 
          <span className="bg-blue-100 text-blue-700 text-sm px-3 py-0.5 rounded-full font-semibold">
            {totalItems} sản phẩm
          </span>
        </h2>
      </div>
      
      <div className="flex flex-col gap-y-4">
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
                    currencyCode={cart?.currency_code}
                  />
                )
              })
          : repeat(3).map((i) => {
              return (
                <div key={i} className="animate-pulse bg-slate-200 h-32 rounded-2xl w-full" />
              )
            })}
      </div>
    </div>
  )
}

export default ItemsTemplate
