"use client"

import { ArrowRightOnRectangle, Heart, MapPin, ShoppingBag, User } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { ROUTES } from "@lib/routes"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

const NAV_ITEMS = [
  { href: ROUTES.account, label: "Đơn hàng của tôi", icon: ShoppingBag },
  { href: ROUTES.accountProfile, label: "Thông tin tài khoản", icon: User },
  { href: ROUTES.accountAddresses, label: "Sổ địa chỉ", icon: MapPin },
  { href: ROUTES.wishlist, label: "Sản phẩm yêu thích", icon: Heart },
]

const getInitials = (customer: HttpTypes.StoreCustomer | null) => {
  const first = customer?.first_name?.[0] ?? ""
  const last = customer?.last_name?.[0] ?? ""
  return (first + last || customer?.email?.[0] || "?").toUpperCase()
}

// Screen 06 sidebar — dark profile card (avatar + name + gold membership
// badge) above the nav menu. Mobile shows a collapsed link list instead.
const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  return (
    <div>
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href={ROUTES.account}
            className="flex items-center gap-x-2 py-2 text-sm text-ink"
            data-testid="account-main-link"
          >
            <ChevronDown className="rotate-90 transform" />
            <span>Tài khoản</span>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3 rounded-[12px] bg-ink px-5 py-4 text-white">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-bold">
                {getInitials(customer)}
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold">
                  {customer?.first_name} {customer?.last_name}
                </span>
                <span className="inline-flex w-fit items-center rounded-full bg-gradient-to-r from-[#c9a227] to-gold px-2.5 py-0.5 text-[10px] font-bold text-ink">
                  Thành viên Routine
                </span>
              </div>
            </div>
            <ul className="text-sm">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <LocalizedClientLink
                    href={href}
                    className="flex items-center justify-between border-b border-line px-1 py-3.5"
                  >
                    <div className="flex items-center gap-x-2.5">
                      <Icon />
                      <span>{label}</span>
                    </div>
                    <ChevronDown className="-rotate-90 transform text-faint" />
                  </LocalizedClientLink>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-1 py-3.5 text-muted"
                  onClick={handleLogout}
                  data-testid="logout-button"
                >
                  <div className="flex items-center gap-x-2.5">
                    <ArrowRightOnRectangle />
                    <span>Đăng xuất</span>
                  </div>
                  <ChevronDown className="-rotate-90 transform text-faint" />
                </button>
              </li>
            </ul>
          </>
        )}
      </div>

      <div className="hidden small:block" data-testid="account-nav">
        <div className="flex flex-col gap-1 overflow-hidden rounded-[16px] border border-line bg-paper">
          <div className="flex items-center gap-3 bg-ink px-5 py-5 text-white">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-bold">
              {getInitials(customer)}
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold leading-none">
                {customer?.first_name} {customer?.last_name}
              </span>
              <span className="inline-flex w-fit items-center rounded-full bg-gradient-to-r from-[#c9a227] to-gold px-2.5 py-0.5 text-[10px] font-bold text-ink">
                Thành viên Routine
              </span>
            </div>
          </div>

          <ul className="flex flex-col gap-0.5 p-2" data-testid="account-nav-menu">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <AccountNavLink href={href} route={route!} icon={Icon}>
                  {label}
                </AccountNavLink>
              </li>
            ))}
            <li className="mt-1 border-t border-line pt-1.5">
              <button
                type="button"
                onClick={handleLogout}
                data-testid="logout-button"
                className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface hover:text-ink"
              >
                <ArrowRightOnRectangle />
                Đăng xuất
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  icon: React.ComponentType<{ className?: string }>
}

const AccountNavLink = ({ href, route, children, icon: Icon }: AccountNavLinkProps) => {
  const { countryCode }: { countryCode: string } = useParams()

  const active = route.split(countryCode)[1] === href

  return (
    <LocalizedClientLink
      href={href}
      className={clx(
        "flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface hover:text-ink",
        {
          "bg-ink text-white hover:bg-ink hover:text-white": active,
        }
      )}
      data-testid={`${href}-link`}
    >
      <Icon className="shrink-0" />
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
