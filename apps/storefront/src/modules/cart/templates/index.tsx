import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  return (
    <div className="py-12 bg-slate-50/70 min-h-[calc(100vh-64px)]">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 large:grid-cols-12 gap-8 items-start">
            <div className="large:col-span-8 flex flex-col gap-y-6">
              {!customer && (
                <>
                  <SignInPrompt />
                </>
              )}
              <ItemsTemplate cart={cart} />
            </div>
            <div className="large:col-span-4 sticky top-28">
              <Summary cart={cart} />
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
