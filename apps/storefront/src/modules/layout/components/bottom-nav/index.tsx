"use client"

import type { FC } from "react"
import { usePathname, useParams } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Mobile bottom tab bar (design_handoff hi-fi screens 01/02/06/07/12).
// Mobile-only (hidden ≥ small/1024px). Five primary destinations; the active
// tab is ink (#141414), the rest are faint (#a8a29a). Hidden on focused flows
// that carry their own sticky bottom bar (PDP, cart, checkout, order, review).
type IconProps = { className?: string }

const HomeIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </svg>
)
const GridIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
)
const SearchIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </svg>
)
const HeartIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 20s-7-4.35-9.3-8.2C1.2 9 2.3 5.5 5.5 5.5c2 0 3.2 1.2 4 2.4.8-1.2 2-2.4 4-2.4 3.2 0 4.3 3.5 2.8 6.3C19 15.65 12 20 12 20Z" />
  </svg>
)
const UserIcon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
  </svg>
)

type Tab = {
  href: string
  label: string
  Icon: FC<IconProps>
  match: (p: string) => boolean
  // Marks a tab as a "fly to" landing zone for the product micro-interaction.
  flyTarget?: "wishlist"
}

const TABS: Tab[] = [
  { href: "/", label: "Trang chủ", Icon: HomeIcon, match: (p: string) => p === "" || p === "/" },
  { href: "/store", label: "Danh mục", Icon: GridIcon, match: (p: string) => p.startsWith("/store") || p.startsWith("/categories") || p.startsWith("/collections") },
  { href: "/search", label: "Tìm kiếm", Icon: SearchIcon, match: (p: string) => p.startsWith("/search") },
  { href: "/account/wishlist", label: "Yêu thích", Icon: HeartIcon, match: (p: string) => p.startsWith("/account/wishlist"), flyTarget: "wishlist" },
  { href: "/account", label: "Tài khoản", Icon: UserIcon, match: (p: string) => p.startsWith("/account") && !p.startsWith("/account/wishlist") },
]

// Focused flows that own the bottom of the viewport — no tab bar there.
const HIDDEN_PATTERNS = [/^\/products\//, /^\/cart/, /^\/checkout/, /\/orders\/details/, /\/review/]

const BottomNav = () => {
  const pathname = usePathname()
  const { countryCode } = useParams()

  // Strip the leading /[countryCode] so we can match app-relative routes.
  const cc = typeof countryCode === "string" ? countryCode : ""
  let appPath = pathname
  if (cc && appPath.startsWith(`/${cc}`)) {
    appPath = appPath.slice(cc.length + 1) || "/"
  }

  if (HIDDEN_PATTERNS.some((re) => re.test(appPath))) return null

  return (
    <>
      {/* Spacer reserves flow space so fixed bar never covers page content. */}
      <div className="h-[calc(58px+env(safe-area-inset-bottom))] small:hidden" />
      <nav
        className="fixed bottom-0 inset-x-0 z-40 small:hidden border-t border-line bg-paper/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        aria-label="Điều hướng chính"
      >
        <ul className="flex items-stretch justify-around px-2 pt-2 pb-1.5">
          {TABS.map(({ href, label, Icon, match, flyTarget }) => {
            const active = match(appPath)
            return (
              <li key={label} className="flex-1">
                <LocalizedClientLink
                  href={href}
                  data-fly-target={flyTarget}
                  className={`flex flex-col items-center gap-[3px] text-[9.5px] transition-colors ${
                    active ? "text-ink font-semibold" : "text-faint font-medium"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-[22px] w-[22px]" />
                  {label}
                </LocalizedClientLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

export default BottomNav
