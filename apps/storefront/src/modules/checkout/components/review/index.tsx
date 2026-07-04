"use client"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const searchParams = useSearchParams()

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
    ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
      ?.length > 0 &&
    cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="p-6">
      <h2
        className={
          "text-sm font-bold text-ink tracking-wide " +
          (!isOpen ? "opacity-40 pointer-events-none select-none" : "")
        }
      >
        HOÀN TẤT ĐƠN HÀNG
      </h2>
      {isOpen && previousStepsCompleted && (
        <>
          <p className="text-xs text-muted leading-relaxed mt-3 mb-5">
            Bằng việc nhấn nút Đặt hàng, bạn xác nhận đã đọc, hiểu và đồng ý
            với Điều khoản sử dụng, Điều khoản bán hàng và Chính sách đổi trả
            của Puzzles.
          </p>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
