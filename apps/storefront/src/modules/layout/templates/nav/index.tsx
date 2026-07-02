import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-16 mx-auto border-b bg-white/80 backdrop-blur-md border-slate-100/80 shadow-sm/50 transition-colors duration-200">
        <nav className="content-container flex items-center justify-between w-full h-full text-small-regular text-slate-700">
          <div className="flex-1 basis-0 h-full flex items-center gap-x-6">
            <div className="h-full flex items-center">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
            {/* Direct Links */}
            <div className="hidden large:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
                href="/store"
                data-testid="nav-store-link-direct"
              >
                Cửa Hàng
              </LocalizedClientLink>
            </div>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="text-xl font-black text-slate-900 tracking-tight hover:opacity-80 transition-opacity"
              data-testid="nav-store-link"
            >
              MEDUSA <span className="text-blue-600">STORE</span>
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-6 h-full flex-1 basis-0 justify-end">
            <div className="hidden small:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
                href="/account"
                data-testid="nav-account-link"
              >
                Tài Khoản
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="font-medium text-slate-600 hover:text-slate-900 flex gap-2 transition-colors"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Giỏ Hàng (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
