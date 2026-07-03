"use client"
import { RadioGroup } from "@headlessui/react"
import { isManual, isStripeLike, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentContainer, {
  StripeCardContainer,
} from "@modules/checkout/components/payment-container"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

// Payment methods that are shown for parity with the design (screen 05:
// COD / Thẻ ATM-Visa / Ví Momo-ZaloPay) but have no configured Medusa
// provider in this backend yet — rendered disabled with a "sắp ra mắt" tag
// instead of pretending they work. See report for the backend dependency.
const UNAVAILABLE_METHODS = [
  { id: "card", title: "Thẻ ATM / Visa" },
  { id: "ewallet", title: "Ví Momo / ZaloPay" },
]

const getLabel = (providerId: string) => {
  if (isManual(providerId)) return "COD - Thanh toán khi nhận hàng"
  return paymentInfoMap[providerId]?.title || providerId
}

const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession) => paymentSession.status === "pending"
  )

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardBrand, setCardBrand] = useState<string | null>(null)
  const [cardComplete, setCardComplete] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSession?.provider_id ?? ""
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "payment"

  const setPaymentMethod = async (method: string) => {
    setError(null)
    setSelectedPaymentMethod(method)
    if (isStripeLike(method)) {
      await initiatePaymentSession(cart, {
        provider_id: method,
      })
    }
  }

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards &&
    ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])
      ?.length > 0 &&
    cart?.total === 0
  )

  const paymentReady =
    (activeSession && (cart?.shipping_methods?.length ?? 0) !== 0) ||
    paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const shouldInputCard =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }

      if (!shouldInputCard) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h2
          className={
            "flex items-center gap-2 text-sm font-bold text-ink tracking-wide " +
            (!isOpen && !paymentReady
              ? "opacity-40 pointer-events-none select-none"
              : "")
          }
        >
          PHƯƠNG THỨC THANH TOÁN
          {!isOpen && paymentReady && <span className="text-accent text-xs">✓</span>}
        </h2>
        {!isOpen && paymentReady && (
          <button
            onClick={handleEdit}
            className="text-xs font-semibold text-muted hover:text-ink transition-colors"
            data-testid="edit-payment-button"
          >
            Sửa
          </button>
        )}
      </div>

      <div>
        <div className={isOpen ? "block" : "hidden"}>
          {!paidByGiftcard && availablePaymentMethods?.length && (
            <RadioGroup
              value={selectedPaymentMethod}
              onChange={(value: string) => setPaymentMethod(value)}
              className="grid grid-cols-1 small:grid-cols-2 gap-3"
            >
              {availablePaymentMethods.map((paymentMethod) => (
                <div key={paymentMethod.id}>
                  {isStripeLike(paymentMethod.id) ? (
                    <StripeCardContainer
                      paymentProviderId={paymentMethod.id}
                      selectedPaymentOptionId={selectedPaymentMethod}
                      paymentInfoMap={{
                        [paymentMethod.id]: {
                          title: getLabel(paymentMethod.id),
                          icon: paymentInfoMap[paymentMethod.id]?.icon,
                        },
                      }}
                      setCardBrand={setCardBrand}
                      setError={setError}
                      setCardComplete={setCardComplete}
                    />
                  ) : (
                    <PaymentContainer
                      paymentInfoMap={{
                        [paymentMethod.id]: {
                          title: getLabel(paymentMethod.id),
                          icon: paymentInfoMap[paymentMethod.id]?.icon,
                        },
                      }}
                      paymentProviderId={paymentMethod.id}
                      selectedPaymentOptionId={selectedPaymentMethod}
                    />
                  )}
                </div>
              ))}

              {UNAVAILABLE_METHODS.filter(
                (m) => !availablePaymentMethods.some((p) => p.id === m.id)
              ).map((method) => (
                <div
                  key={method.id}
                  className="flex items-center justify-between h-[52px] px-3.5 rounded-[12px] border border-line-strong opacity-40 cursor-not-allowed"
                  title="Cần cấu hình payment provider trên backend"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-full border border-line-strong flex-none" />
                    <span className="text-xs text-ink">{method.title}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-muted uppercase">
                    Sắp ra mắt
                  </span>
                </div>
              ))}
            </RadioGroup>
          )}

          {paidByGiftcard && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-ink">
                Phương thức thanh toán
              </span>
              <span className="text-xs text-muted" data-testid="payment-method-summary">
                Thẻ quà tặng
              </span>
            </div>
          )}

          <ErrorMessage error={error} data-testid="payment-method-error-message" />

          <button
            onClick={handleSubmit}
            disabled={
              isLoading ||
              (isStripeLike(selectedPaymentMethod) && !cardComplete) ||
              (!selectedPaymentMethod && !paidByGiftcard)
            }
            data-testid="submit-payment-button"
            className="btn-primary w-full mt-6 disabled:opacity-60"
          >
            {isLoading
              ? "Đang xử lý…"
              : !activeSession && isStripeLike(selectedPaymentMethod)
                ? "Nhập thông tin thẻ"
                : "Tiếp tục xem lại đơn"}
          </button>
        </div>

        <div className={isOpen ? "hidden" : "block"}>
          {cart && paymentReady && activeSession ? (
            <div className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-ink">
                {getLabel(activeSession?.provider_id)}
              </span>
              {isStripeLike(selectedPaymentMethod) && cardBrand && (
                <span className="text-muted">{cardBrand}</span>
              )}
            </div>
          ) : paidByGiftcard ? (
            <div className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-ink">Thẻ quà tặng</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default Payment
