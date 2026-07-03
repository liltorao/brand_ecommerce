import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import CartMobileCheckoutBar from "../components/mobile-checkout-bar"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
  region,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  region: HttpTypes.StoreRegion
}) => {
  return (
    <div className="py-10 small:py-14 bg-paper-warm min-h-[calc(100vh-64px)]">
      <div
        className="content-container pb-28 small:pb-0"
        data-testid="cart-container"
      >
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 large:grid-cols-[1fr_360px] gap-8 items-start">
            <div className="flex flex-col gap-y-5">
              {!customer && <SignInPrompt />}
              <ItemsTemplate cart={cart} />
            </div>
            <div className="large:sticky large:top-28">
              <Summary cart={cart} />
            </div>
          </div>
        ) : (
          <EmptyCartMessage region={region} />
        )}
      </div>
      {/* Sticky mobile checkout CTA (hi-fi screen 04). */}
      {cart?.items?.length ? <CartMobileCheckoutBar cart={cart} /> : null}
    </div>
  )
}

export default CartTemplate
