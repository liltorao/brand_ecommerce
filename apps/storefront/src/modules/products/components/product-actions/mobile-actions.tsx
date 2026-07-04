import { Dialog, Transition } from "@headlessui/react"
import { clx } from "@modules/common/components/ui"
import React, { Fragment, useMemo } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import X from "@modules/common/icons/x"

import { getProductPrice } from "@lib/util/get-product-price"
import { isSimpleProduct } from "@lib/util/product"
import { HttpTypes } from "@medusajs/types"
import OptionSelect from "./option-select"

type MobileActionsProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  options: Record<string, string | undefined>
  updateOptions: (optionId: string, value: string) => void
  isValueDisabled: (optionId: string, value: string) => boolean
  inStock?: boolean
  handleAddToCart: (source?: HTMLElement | null) => void
  isAdding?: boolean
  show: boolean
  optionsDisabled: boolean
}

// Sticky bottom add-to-cart bar (design_handoff mobile hi-fi screen 03):
// surfaces once the desktop actions block scrolls out of view. Tapping
// "Chọn phân loại" opens a bottom sheet with the same color/size selectors.
const MobileActions: React.FC<MobileActionsProps> = ({
  product,
  variant,
  options,
  updateOptions,
  isValueDisabled,
  inStock,
  handleAddToCart,
  isAdding,
  show,
  optionsDisabled,
}) => {
  const { state, open, close } = useToggleState()

  const price = getProductPrice({
    product: product,
    variantId: variant?.id,
  })

  const selectedPrice = useMemo(() => {
    if (!price) {
      return null
    }
    const { variantPrice, cheapestPrice } = price

    return variantPrice || cheapestPrice || null
  }, [price])

  const isSimple = isSimpleProduct(product)

  return (
    <>
      <div
        className={clx(
          "small:hidden inset-x-0 bottom-0 fixed z-50",
          { "pointer-events-none": !show }
        )}
      >
        <Transition
          as={Fragment}
          show={show}
          enter="ease-in-out duration-300"
          enterFrom="opacity-0 translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="ease-in duration-200"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-2"
        >
          <div
            className="bg-paper/95 backdrop-blur-md border-t border-line flex items-center gap-3 px-4 py-3"
            data-testid="mobile-actions"
          >
            {!isSimple && (
              <button
                type="button"
                onClick={open}
                data-testid="mobile-actions-button"
                className="flex flex-col items-start justify-center h-[52px] px-4 rounded-[12px] border border-line-strong text-left shrink-0 max-w-[38%]"
              >
                <span className="text-[10px] text-muted uppercase tracking-wide">
                  Phân loại
                </span>
                <span className="text-xs font-semibold text-ink truncate">
                  {variant ? Object.values(options).join(" / ") : "Chọn"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => handleAddToCart(e.currentTarget)}
              disabled={!inStock || !variant}
              className="flex-1 h-[52px] rounded-[12px] bg-ink text-white text-xs font-semibold uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
              data-testid="mobile-cart-button"
            >
              {isAdding
                ? "Đang thêm…"
                : !variant
                ? "Chọn phân loại"
                : !inStock
                ? "Hết hàng"
                : (
                  <>
                    Thêm vào giỏ
                    {selectedPrice && (
                      <span className="opacity-80">
                        — {selectedPrice.calculated_price}
                      </span>
                    )}
                  </>
                )}
            </button>
          </div>
        </Transition>
      </div>

      <Transition appear show={state} as={Fragment}>
        <Dialog as="div" className="relative z-[75]" onClose={close}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed bottom-0 inset-x-0">
            <div className="flex min-h-full h-full items-end justify-center text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4"
                enterTo="opacity-100 translate-y-0"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 translate-y-4"
              >
                <Dialog.Panel
                  className="w-full transform overflow-hidden text-left flex flex-col gap-y-3 bg-paper rounded-t-[16px]"
                  data-testid="mobile-actions-modal"
                >
                  <div className="w-full flex justify-between items-center px-6 pt-5">
                    <span className="text-sm font-bold uppercase tracking-wide text-ink">
                      Chọn phân loại
                    </span>
                    <button
                      onClick={close}
                      className="w-9 h-9 rounded-full bg-surface text-ink flex justify-center items-center"
                      data-testid="close-modal-button"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="px-6 pb-10 pt-2">
                    {(product.variants?.length ?? 0) > 1 && (
                      <div className="flex flex-col gap-y-6">
                        {(product.options || []).map((option) => (
                          <OptionSelect
                            key={option.id}
                            option={option}
                            current={options[option.id]}
                            updateOption={updateOptions}
                            title={option.title ?? ""}
                            disabled={optionsDisabled}
                            isValueDisabled={(value) =>
                              isValueDisabled(option.id, value)
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileActions
