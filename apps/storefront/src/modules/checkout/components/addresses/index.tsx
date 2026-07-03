"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-ink tracking-wide">
          THÔNG TIN GIAO HÀNG
          {!isOpen && cart?.shipping_address && (
            <span className="text-accent text-xs">✓</span>
          )}
        </h2>
        {!isOpen && cart?.shipping_address && (
          <button
            onClick={handleEdit}
            className="text-xs font-semibold text-muted hover:text-ink transition-colors"
            data-testid="edit-address-button"
          >
            Sửa
          </button>
        )}
      </div>

      {isOpen ? (
        <form action={formAction}>
          <ShippingAddress
            customer={customer}
            checked={sameAsBilling}
            onChange={toggleSameAsBilling}
            cart={cart}
          />

          {!sameAsBilling && (
            <div className="mt-6">
              <h3 className="text-sm font-bold text-ink tracking-wide mb-4">
                ĐỊA CHỈ THANH TOÁN
              </h3>
              <BillingAddress cart={cart} />
            </div>
          )}

          <SubmitButton className="mt-6 w-full" data-testid="submit-address-button">
            Tiếp tục đến vận chuyển
          </SubmitButton>
          <ErrorMessage error={message} data-testid="address-error-message" />
        </form>
      ) : (
        <div className="text-xs">
          {cart && cart.shipping_address ? (
            <div className="flex flex-col small:flex-row gap-6">
              <div className="flex flex-col gap-1" data-testid="shipping-address-summary">
                <span className="font-semibold text-ink mb-0.5">Giao hàng</span>
                <span className="text-muted">
                  {cart.shipping_address.first_name}{" "}
                  {cart.shipping_address.last_name}
                </span>
                <span className="text-muted">
                  {cart.shipping_address.address_1}
                </span>
                <span className="text-muted">
                  {cart.shipping_address.city}, {cart.shipping_address.province}
                </span>
              </div>

              <div className="flex flex-col gap-1" data-testid="shipping-contact-summary">
                <span className="font-semibold text-ink mb-0.5">Liên hệ</span>
                <span className="text-muted">{cart.shipping_address.phone}</span>
                <span className="text-muted">{cart.email}</span>
              </div>

              <div className="flex flex-col gap-1" data-testid="billing-address-summary">
                <span className="font-semibold text-ink mb-0.5">Thanh toán</span>
                <span className="text-muted">
                  {sameAsBilling
                    ? "Giống địa chỉ giao hàng"
                    : `${cart.billing_address?.first_name ?? ""} ${cart.billing_address?.last_name ?? ""}`}
                </span>
              </div>
            </div>
          ) : (
            <Spinner />
          )}
        </div>
      )}
    </div>
  )
}

export default Addresses
