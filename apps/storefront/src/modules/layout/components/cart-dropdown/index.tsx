"use client"

import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react"
import { convertToLocale } from "@lib/util/money"
import { ROUTES } from "@lib/routes"
import { ShoppingBag } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"

const CartDropdown = ({
  cart: cartState,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timer | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const open = () => setCartDropdownOpen(true)
  const close = () => setCartDropdownOpen(false)

  const totalItems =
    cartState?.items?.reduce((acc, item) => {
      return acc + item.quantity
    }, 0) || 0

  const subtotal = cartState?.subtotal ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  const timedOpen = () => {
    open()

    const timer = setTimeout(close, 5000)

    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }

    open()
  }

  // Clean up the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, itemRef.current])

  return (
    <div
      className="h-full z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        <PopoverButton className="h-full focus:outline-none">
          <LocalizedClientLink
            className="relative flex items-center text-ink hover:text-accent transition-colors"
            href={ROUTES.cart}
            data-testid="nav-cart-link"
            data-fly-target="cart"
            aria-label={`Giỏ hàng (${totalItems})`}
          >
            <ShoppingBag className="h-[22px] w-[22px]" />
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-white">
                {totalItems}
              </span>
            )}
          </LocalizedClientLink>
        </PopoverButton>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-2"
        >
          <PopoverPanel
            static
            className="hidden small:block absolute top-[calc(100%+12px)] right-0 bg-white border border-slate-100 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] w-[420px] text-slate-800 overflow-hidden"
            data-testid="nav-cart-dropdown"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">Giỏ hàng của bạn</h3>
              <span className="text-sm font-medium text-slate-500">{totalItems} sản phẩm</span>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="overflow-y-auto max-h-[400px] px-5 py-4 grid grid-cols-1 gap-y-4 no-scrollbar">
                  {cartState.items
                    .sort((a, b) => {
                      return (a.created_at ?? "") > (b.created_at ?? "")
                        ? -1
                        : 1
                    })
                    .map((item) => (
                      <div
                        className="grid grid-cols-[80px_1fr] gap-x-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0"
                        key={item.id}
                        data-testid="cart-item"
                      >
                        <LocalizedClientLink
                          href={ROUTES.product(item.product_handle!)}
                          className="w-20 h-20 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                        >
                          <Thumbnail
                            thumbnail={item.thumbnail}
                            images={item.variant?.product?.images}
                            size="square"
                            className="object-cover w-full h-full"
                          />
                        </LocalizedClientLink>
                        <div className="flex flex-col justify-between flex-1 py-0.5">
                          <div className="flex flex-col flex-1">
                            <div className="flex items-start justify-between">
                              <div className="flex flex-col overflow-hidden mr-3">
                                <h3 className="text-sm font-bold text-slate-900 truncate hover:text-blue-600 transition-colors">
                                  <LocalizedClientLink
                                    href={ROUTES.product(item.product_handle!)}
                                    data-testid="product-link"
                                  >
                                    {item.title}
                                  </LocalizedClientLink>
                               </h3>
                                <LineItemOptions
                                  variant={item.variant}
                                  className="text-xs text-slate-500 mt-0.5"
                                  data-testid="cart-item-variant"
                                  data-value={item.variant}
                                />
                                <span
                                  className="text-xs font-medium text-slate-500 mt-1"
                                  data-testid="cart-item-quantity"
                                  data-value={item.quantity}
                                >
                                  SL: {item.quantity}
                                </span>
                              </div>
                              <div className="flex justify-end flex-shrink-0">
                                <LineItemPrice
                                  item={item}
                                  style="tight"
                                  currencyCode={cartState.currency_code}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-start mt-2">
                            <DeleteButton
                              id={item.id}
                              className="text-xs text-slate-400 hover:text-red-500 transition-colors"
                              data-testid="cart-item-remove-button"
                            >
                              Xóa
                            </DeleteButton>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="p-5 flex flex-col gap-y-4 border-t border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-semibold text-sm">
                      Tổng phụ <span className="font-normal text-xs text-slate-400">(chưa bao gồm thuế)</span>
                    </span>
                    <span
                      className="text-lg font-bold text-slate-900"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink href={ROUTES.cart} passHref>
                    <button
                      className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-colors active:scale-[0.98]"
                      data-testid="go-to-cart-button"
                    >
                      Xem Giỏ Hàng
                    </button>
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div>
                <div className="flex py-16 px-6 flex-col gap-y-4 items-center justify-center text-center">
                  <div className="bg-slate-100 text-slate-400 flex items-center justify-center w-16 h-16 rounded-full mb-2">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-slate-600">Chưa có sản phẩm nào trong giỏ hàng.</span>
                  <div className="mt-2">
                    <LocalizedClientLink href={ROUTES.store}>
                      <>
                        <span className="sr-only">Go to all products page</span>
                        <button 
                          onClick={close}
                          className="px-6 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-medium rounded-xl shadow-sm transition-all"
                        >
                          Khám phá sản phẩm
                        </button>
                      </>
                    </LocalizedClientLink>
                  </div>
                </div>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
