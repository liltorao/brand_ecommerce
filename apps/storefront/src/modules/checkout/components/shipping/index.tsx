"use client"
import { Radio, RadioGroup } from "@headlessui/react"
import { setShippingMethod } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

const PICKUP_OPTION_ON = "__PICKUP_ON"
const PICKUP_OPTION_OFF = "__PICKUP_OFF"

type ShippingProps = {
  cart: HttpTypes.StoreCart
  availableShippingMethods: HttpTypes.StoreCartShippingOption[] | null
}

function formatAddress(address: HttpTypes.StoreCartAddress) {
  if (!address) {
    return ""
  }

  let ret = ""

  if (address.address_1) {
    ret += ` ${address.address_1}`
  }

  if (address.address_2) {
    ret += `, ${address.address_2}`
  }

  if (address.postal_code) {
    ret += `, ${address.postal_code} ${address.city}`
  }

  if (address.country_code) {
    ret += `, ${address.country_code.toUpperCase()}`
  }

  return ret
}

const RadioRow = ({
  checked,
  disabled,
  title,
  price,
}: {
  checked: boolean
  disabled?: boolean
  title: React.ReactNode
  price: React.ReactNode
}) => (
  <div
    className={
      "flex items-center gap-3 h-[52px] px-3.5 rounded-[12px] border cursor-pointer transition-colors " +
      (checked ? "border-ink" : "border-line-strong") +
      (disabled ? " opacity-40 cursor-not-allowed" : "")
    }
  >
    <span
      className={
        "w-[18px] h-[18px] rounded-full border flex items-center justify-center flex-none " +
        (checked ? "border-ink" : "border-line-strong")
      }
    >
      {checked && <span className="w-2.5 h-2.5 rounded-full bg-ink" />}
    </span>
    <span className="text-xs text-ink flex-1">{title}</span>
    <span className="text-xs text-muted">{price}</span>
  </div>
)

const Shipping: React.FC<ShippingProps> = ({
  cart,
  availableShippingMethods,
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingPrices, setIsLoadingPrices] = useState(true)

  const [showPickupOptions, setShowPickupOptions] =
    useState<string>(PICKUP_OPTION_OFF)
  const [calculatedPricesMap, setCalculatedPricesMap] = useState<
    Record<string, number>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [shippingMethodId, setShippingMethodId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id || null
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "delivery"

  const _shippingMethods = availableShippingMethods?.filter(
    (sm) =>
      (
        sm as unknown as {
          service_zone?: { fulfillment_set?: { type?: string } }
        }
      ).service_zone?.fulfillment_set?.type !== "pickup"
  )

  const _pickupMethods = availableShippingMethods?.filter(
    (sm) =>
      (
        sm as unknown as {
          service_zone?: { fulfillment_set?: { type?: string } }
        }
      ).service_zone?.fulfillment_set?.type === "pickup"
  )

  const hasPickupOptions = !!_pickupMethods?.length

  useEffect(() => {
    setIsLoadingPrices(true)

    if (_shippingMethods?.length) {
      const promises = _shippingMethods
        .filter((sm) => sm.price_type === "calculated")
        .map((sm) => calculatePriceForShippingOption(sm.id, cart.id))

      if (promises.length) {
        Promise.allSettled(promises).then((res) => {
          const pricesMap: Record<string, number> = {}
          res
            .filter((r) => r.status === "fulfilled")
            .forEach((p) => {
              if (p.value?.id) {
                pricesMap[p.value.id] = p.value.amount ?? 0
              }
            })

          setCalculatedPricesMap(pricesMap)
          setIsLoadingPrices(false)
        })
      } else {
        setIsLoadingPrices(false)
      }
    }

    if (_pickupMethods?.find((m) => m.id === shippingMethodId)) {
      setShowPickupOptions(PICKUP_OPTION_ON)
    }
  }, [availableShippingMethods])

  const handleEdit = () => {
    router.push(pathname + "?step=delivery", { scroll: false })
  }

  const handleSubmit = () => {
    router.push(pathname + "?step=payment", { scroll: false })
  }

  const handleSetShippingMethod = async (
    id: string,
    variant: "shipping" | "pickup"
  ) => {
    setError(null)

    setShowPickupOptions(
      variant === "pickup" ? PICKUP_OPTION_ON : PICKUP_OPTION_OFF
    )

    let currentId: string | null = null
    setIsLoading(true)
    setShippingMethodId((prev) => {
      currentId = prev
      return id
    })

    await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      .catch((err) => {
        setShippingMethodId(currentId)
        setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        setIsLoading(false)
      })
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
            (!isOpen && cart.shipping_methods?.length === 0
              ? "opacity-40 pointer-events-none select-none"
              : "")
          }
        >
          PHƯƠNG THỨC VẬN CHUYỂN
          {!isOpen && (cart.shipping_methods?.length ?? 0) > 0 && (
            <span className="text-accent text-xs">✓</span>
          )}
        </h2>
        {!isOpen &&
          cart?.shipping_address &&
          cart?.billing_address &&
          cart?.email && (
            <button
              onClick={handleEdit}
              className="text-xs font-semibold text-muted hover:text-ink transition-colors"
              data-testid="edit-delivery-button"
            >
              Sửa
            </button>
          )}
      </div>

      {isOpen ? (
        <>
          <div className="flex flex-col gap-3" data-testid="delivery-options-container">
            {hasPickupOptions && (
              <RadioGroup
                value={showPickupOptions}
                onChange={(_value) => {
                  const id = _pickupMethods.find(
                    (option) => !option.insufficient_inventory
                  )?.id

                  if (id) {
                    handleSetShippingMethod(id, "pickup")
                  }
                }}
              >
                <Radio value={PICKUP_OPTION_ON} data-testid="delivery-option-radio">
                  <RadioRow
                    checked={showPickupOptions === PICKUP_OPTION_ON}
                    title="Nhận tại cửa hàng"
                    price="-"
                  />
                </Radio>
              </RadioGroup>
            )}

            <RadioGroup
              value={shippingMethodId}
              onChange={(v) => {
                if (v) {
                  return handleSetShippingMethod(v, "shipping")
                }
              }}
              className="flex flex-col gap-3"
            >
              {_shippingMethods?.map((option) => {
                const isDisabled =
                  option.price_type === "calculated" &&
                  !isLoadingPrices &&
                  typeof calculatedPricesMap[option.id] !== "number"

                return (
                  <Radio
                    key={option.id}
                    value={option.id}
                    data-testid="delivery-option-radio"
                    disabled={isDisabled}
                  >
                    <RadioRow
                      checked={option.id === shippingMethodId}
                      disabled={isDisabled}
                      title={option.name}
                      price={
                        option.price_type === "flat" ? (
                          convertToLocale({
                            amount: option.amount!,
                            currency_code: cart?.currency_code,
                          })
                        ) : calculatedPricesMap[option.id] ? (
                          convertToLocale({
                            amount: calculatedPricesMap[option.id],
                            currency_code: cart?.currency_code,
                          })
                        ) : isLoadingPrices ? (
                          "…"
                        ) : (
                          "-"
                        )
                      }
                    />
                  </Radio>
                )
              })}
            </RadioGroup>
          </div>

          {showPickupOptions === PICKUP_OPTION_ON && (
            <div className="mt-5">
              <span className="text-xs font-semibold text-ink mb-3 block">
                Chọn cửa hàng gần bạn
              </span>
              <RadioGroup
                value={shippingMethodId}
                onChange={(v) => {
                  if (v) {
                    return handleSetShippingMethod(v, "pickup")
                  }
                }}
                className="flex flex-col gap-3"
              >
                {_pickupMethods?.map((option) => {
                  return (
                    <Radio
                      key={option.id}
                      value={option.id}
                      disabled={option.insufficient_inventory}
                      data-testid="delivery-option-radio"
                    >
                      <RadioRow
                        checked={option.id === shippingMethodId}
                        disabled={option.insufficient_inventory}
                        title={
                          <span className="flex flex-col">
                            <span>{option.name}</span>
                            <span className="text-[11px] text-muted">
                              {formatAddress(
                                (
                                  option as unknown as {
                                    service_zone?: {
                                      fulfillment_set?: {
                                        location?: {
                                          address: HttpTypes.StoreCartAddress
                                        }
                                      }
                                    }
                                  }
                                ).service_zone?.fulfillment_set?.location
                                  ?.address as HttpTypes.StoreCartAddress
                              )}
                            </span>
                          </span>
                        }
                        price={convertToLocale({
                          amount: option.amount!,
                          currency_code: cart?.currency_code,
                        })}
                      />
                    </Radio>
                  )
                })}
              </RadioGroup>
            </div>
          )}

          <ErrorMessage error={error} data-testid="delivery-option-error-message" />

          <button
            onClick={handleSubmit}
            disabled={!cart.shipping_methods?.[0] || isLoading}
            data-testid="submit-delivery-option-button"
            className="btn-primary w-full mt-6 disabled:opacity-60"
          >
            {isLoading ? "Đang xử lý…" : "Tiếp tục đến thanh toán"}
          </button>
        </>
      ) : (
        <div className="text-xs">
          {cart && (cart.shipping_methods?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-ink">Phương thức</span>
              <span className="text-muted">
                {cart.shipping_methods!.at(-1)!.name}{" "}
                {convertToLocale({
                  amount: cart.shipping_methods!.at(-1)!.amount!,
                  currency_code: cart?.currency_code,
                })}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Shipping
