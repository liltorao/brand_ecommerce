import { getStorefrontContent } from "@lib/data/store-content"
import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Thanh toán",
}

export default async function Checkout() {
  const cart = await retrieveCart()

  if (!cart) {
    return notFound()
  }

  const customer = await retrieveCustomer()
  const { free_shipping_threshold } = await getStorefrontContent()

  return (
    <div className="grid grid-cols-1 large:grid-cols-[1fr_360px] content-container gap-8 py-8 small:py-10 items-start">
      <PaymentWrapper cart={cart}>
        <CheckoutForm cart={cart} customer={customer} />
      </PaymentWrapper>
      <div className="large:sticky large:top-8">
        <CheckoutSummary
          cart={cart}
          freeShippingThreshold={free_shipping_threshold}
        />
      </div>
    </div>
  )
}
