"use client"

import React from "react"

import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import X from "@modules/common/icons/x"
import ErrorMessage from "../error-message"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const [errorMessage, setErrorMessage] = React.useState("")
  const [isApplying, setIsApplying] = React.useState(false)

  const { promotions = [] } = cart

  const removePromotionCode = async (code: string) => {
    const validPromotions = promotions.filter(
      (promotion) => promotion.code !== code
    )

    await applyPromotions(
      validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
    )
  }

  const addPromotionCode = async (formData: FormData) => {
    setErrorMessage("")

    const code = formData.get("code")
    if (!code) {
      return
    }
    const input = document.getElementById(
      "promotion-input"
    ) as HTMLInputElement | null
    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    codes.push(code.toString())

    setIsApplying(true)
    try {
      await applyPromotions(codes)
      if (input) {
        input.value = ""
      }
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    } finally {
      setIsApplying(false)
    }
  }

  return (
    <div className="w-full flex flex-col gap-3">
      <form action={(a) => addPromotionCode(a)} className="flex gap-2">
        <input
          id="promotion-input"
          name="code"
          type="text"
          placeholder="Mã giảm giá"
          autoComplete="off"
          data-testid="discount-input"
          className="flex-1 h-[38px] px-3 text-xs bg-paper border border-dashed border-line-strong rounded-[10px] text-ink placeholder:text-muted focus:outline-none focus:border-ink"
        />
        <button
          type="submit"
          disabled={isApplying}
          data-testid="discount-apply-button"
          className="h-[38px] px-4 rounded-[10px] bg-ink text-white text-xs font-semibold shrink-0 disabled:opacity-60 transition-opacity"
        >
          Áp dụng
        </button>
      </form>

      <ErrorMessage error={errorMessage} data-testid="discount-error-message" />

      {promotions.length > 0 && (
        <div className="flex flex-col gap-2">
          {promotions.map((promotion) => (
            <div
              key={promotion.id}
              className="flex items-center justify-between gap-2 bg-surface rounded-[10px] px-3 py-2"
              data-testid="discount-row"
            >
              <span className="text-xs font-semibold text-ink truncate">
                {promotion.code}
                {promotion.application_method?.value !== undefined &&
                  promotion.application_method.currency_code !== undefined && (
                    <span className="text-muted font-normal">
                      {" "}
                      (
                      {promotion.application_method.type === "percentage"
                        ? `${promotion.application_method.value}%`
                        : convertToLocale({
                            amount: +promotion.application_method.value,
                            currency_code:
                              promotion.application_method.currency_code,
                          })}
                      )
                    </span>
                  )}
              </span>
              {!promotion.is_automatic && (
                <button
                  type="button"
                  className="text-muted hover:text-accent transition-colors shrink-0"
                  onClick={() => {
                    if (!promotion.code) {
                      return
                    }
                    removePromotionCode(promotion.code)
                  }}
                  data-testid="remove-discount-button"
                >
                  <X size={12} />
                  <span className="sr-only">Xóa mã giảm giá</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DiscountCode
