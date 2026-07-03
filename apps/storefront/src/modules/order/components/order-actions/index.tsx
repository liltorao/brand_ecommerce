import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import BuyAgainButton from "@modules/order/components/buy-again-button"

type OrderActionsProps = {
  order: HttpTypes.StoreOrder
}

// Screen 10 footer actions: "Liên hệ hỗ trợ" (outline) + "Mua lại".
const OrderActions = ({ order }: OrderActionsProps) => {
  return (
    <div className="flex gap-2.5">
      <LocalizedClientLink
        href={ROUTES.contact}
        className="btn-outline h-[42px] flex-1 px-4 text-xs"
      >
        Liên hệ hỗ trợ
      </LocalizedClientLink>
      <BuyAgainButton
        order={order}
        className="flex-1"
        buttonClassName="h-[42px] px-4 text-xs"
      />
    </div>
  )
}

export default OrderActions
