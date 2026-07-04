import { Suspense } from "react"

import { retrieveCustomer } from "@lib/data/customer"
import { ROUTES } from "@lib/routes"
import { ArrowRightOnRectangle, Heart, ShoppingBag, User } from "@medusajs/icons"
import AnnouncementBar from "@modules/layout/components/announcement-bar"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import NavLinks, { NavLink } from "@modules/layout/components/nav-links"
import NavSearch from "@modules/layout/components/nav-search"

// Shared Puzzles header (design_handoff wireframe screen 01): dark utility strip
// → header with logo, primary menu, search, account/wishlist/cart. NAM/NỮ point
// at the gender product categories (seeded handles men/women; unisex → both).
// Active-page highlighting lives in <NavLinks/>.
//
// Responsive strategy (Medusa breakpoints: small=1024, large=1440):
// ≥ small → full web header (horizontal menu, search, account, wishlist, cart).
// < small → mobile: logo + cart icon only; the bottom tab bar handles nav.
// No hamburger — every width is covered by either the web menu or the bottom nav.
const MENU: NavLink[] = [
  { label: "NAM", href: ROUTES.menCategory },
  { label: "NỮ", href: ROUTES.womenCategory },
  { label: "VỀ PUZZLES", href: ROUTES.about },
  { label: "ƯU ĐÃI", href: ROUTES.offers, accent: true },
]

export default async function Nav() {
  const customer = await retrieveCustomer().catch(() => null)

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      {/* Utility strip (dismissible) */}
      <AnnouncementBar />

      <header className="relative h-16 border-b border-line bg-paper/95 backdrop-blur-md">
        <nav className="content-container flex items-center gap-6 w-full h-full text-sm text-ink">
          {/* Logo */}
          <LocalizedClientLink
            href={ROUTES.home}
            className="font-display text-xl font-extrabold text-ink uppercase tracking-[0.2em] hover:opacity-80 transition-opacity"
            data-testid="nav-store-link"
          >
            PUZZLES
          </LocalizedClientLink>

          {/* Primary menu */}
          <NavLinks links={MENU} />

          <div className="flex-1" />

          {/* Search box */}
          <NavSearch />

          {/* Right icons — uniform 22px. Account shows the user icon + name when
              signed in, or a login (door) icon + "Đăng nhập" for guests. */}
          <div className="flex items-center gap-4 text-[13px] font-semibold">
            <LocalizedClientLink
              href={ROUTES.account}
              className="hidden small:flex items-center gap-1.5 text-ink hover:text-accent transition-colors"
              data-testid="nav-account-link"
            >
              {customer ? (
                <User className="h-[22px] w-[22px]" />
              ) : (
                <ArrowRightOnRectangle className="h-[22px] w-[22px]" />
              )}
              <span>{customer ? customer.first_name || "Tài khoản" : "Đăng nhập"}</span>
            </LocalizedClientLink>
            <LocalizedClientLink
              href={ROUTES.wishlist}
              className="hidden small:flex items-center text-ink hover:text-accent transition-colors"
              data-fly-target="wishlist"
              aria-label="Yêu thích"
            >
              <Heart className="h-[22px] w-[22px]" />
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  href={ROUTES.cart}
                  className="flex items-center text-ink hover:text-accent transition-colors"
                  data-testid="nav-cart-link"
                  data-fly-target="cart"
                  aria-label="Giỏ hàng"
                >
                  <ShoppingBag className="h-[22px] w-[22px]" />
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
