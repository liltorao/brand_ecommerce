import { HttpTypes } from "@medusajs/types"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

// Screen 10 "ĐỊA CHỈ NHẬN HÀNG" card — reused as-is (self-contained card) by
// the checkout confirmation template, so it must not depend on an outer
// wrapper for its border/padding.
const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const address = order.shipping_address

  return (
    <div
      className="flex flex-col gap-2 rounded-[12px] border border-line p-4"
      data-testid="shipping-address-summary"
    >
      <span className="text-xs font-bold uppercase tracking-wide text-ink">
        Địa chỉ nhận hàng
      </span>
      <span className="text-sm font-semibold text-ink">
        {address?.first_name} {address?.last_name}
        {address?.phone ? ` · ${address.phone}` : ""}
      </span>
      <span className="text-xs leading-relaxed text-muted" data-testid="shipping-contact-summary">
        {[address?.address_1, address?.address_2].filter(Boolean).join(", ")}
        {address?.address_1 || address?.address_2 ? ", " : ""}
        {[address?.city, address?.province].filter(Boolean).join(", ")}
      </span>
      {order.shipping_methods?.[0] && (
        <span
          className="mt-1 text-xs text-muted"
          data-testid="shipping-method-summary"
        >
          Vận chuyển: {(order.shipping_methods[0] as { name?: string }).name}
        </span>
      )}
    </div>
  )
}

export default ShippingDetails
