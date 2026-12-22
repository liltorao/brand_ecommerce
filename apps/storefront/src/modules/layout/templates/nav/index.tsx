import { Suspense } from "react"

import { retrieveCustomer } from "@lib/data/customer"
import { getStorefrontContent } from "@lib/data/store-content"
import { ROUTES } from "@lib/routes"
import { Heart, ShoppingBag, User } from "@medusajs/icons"
import AnnouncementBar from "@modules/layout/components/announcement-bar"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import MegaMenu from "@modules/layout/components/mega-menu"
import NavLinks, { NavLink } from "@modules/layout/components/nav-links"
import NavSearch from "@modules/layout/components/nav-search"

// Shared Puzzles header: black announcement strip, then a three-zone bar —
// logo (left), primary menu (centre), search + wishlist/account/cart (right).
// "Cửa hàng" opens the mega-menu; NAM/NỮ point at the gender product
// categories (seeded handles men/women; unisex → both). Active-page
// highlighting and the mega-menu reveal live in <NavLinks/>.
//
// Responsive strategy (Medusa breakpoints: small=1024, large=1440):
// ≥ small → full web header.
// < small → mobile: logo + cart icon only; the bottom tab bar handles nav.
// No hamburger — every width is covered by either the web menu or the bottom nav.
//
// The mega-menu panel is positioned against <header>, so the <nav> and the
// wrappers around <NavLinks/> must stay non-positioned.
export default async function Nav() {
  const { announcement_messages } = await getStorefrontContent()
  const customer = await retrieveCustomer().catch(() => null)

  const menu: NavLink[] = [
    { label: "Cửa hàng", href: ROUTES.store, mega: <MegaMenu /> },
    { label: "Nam", href: ROUTES.menCategory },
    { label: "Nữ", href: ROUTES.womenCategory },
    { label: "Bộ sưu tập", href: "/collections" },
    { label: "Về Puzzles", href: ROUTES.about },
    { label: "Ưu đãi", href: ROUTES.offers, accent: true },
  ]

  const iconLink = "flex items-center text-ink transition-opacity hover:opacity-60"

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      {/* Utility strip (dismissible) */}
      <AnnouncementBar messages={announcement_messages} />

      <header className="relative h-16 border-b border-line bg-paper">
        <nav className="content-container grid h-full w-full grid-cols-[1fr_auto_1fr] items-center gap-6 text-ink">
          {/* Logo */}
          <LocalizedClientLink
            href={ROUTES.home}
            className="justify-self-start font-display text-[22px] font-normal uppercase leading-none tracking-[0.32em] text-ink transition-opacity hover:opacity-70"
            data-testid="nav-store-link"
          >
            Puzzles
          </LocalizedClientLink>

          {/* Primary menu */}
          <NavLinks links={menu} />

          {/* Search + icons. Pinned to the third column: on mobile the menu
              is display:none and would otherwise let this slide into column 2. */}
          <div className="col-start-3 flex items-center justify-end gap-5">
            <NavSearch />
            <LocalizedClientLink
              href={ROUTES.wishlist}
              className={`hidden small:flex ${iconLink}`}
              data-fly-target="wishlist"
              aria-label="Yêu thích"
            >
              <Heart className="h-5 w-5" />
            </LocalizedClientLink>
            <LocalizedClientLink
              href={ROUTES.account}
              className={`hidden small:flex ${iconLink}`}
              data-testid="nav-account-link"
              aria-label={
                customer ? customer.first_name || "Tài khoản" : "Đăng nhập"
              }
            >
              <User className="h-5 w-5" />
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  href={ROUTES.cart}
                  className={iconLink}
                  data-testid="nav-cart-link"
                  data-fly-target="cart"
                  aria-label="Giỏ hàng"
                >
                  <ShoppingBag className="h-5 w-5" />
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
