"use client"

import { usePathname, useParams } from "next/navigation"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type NavLink = {
  label: string
  href: string
  accent?: boolean
}

type NavLinksProps = {
  links: NavLink[]
}

// Client wrapper for the primary desktop menu: highlights the link matching the
// current route (usePathname strips the /{countryCode} prefix so /vn/categories/men
// matches the "NAM" entry's /categories/men href). Kept as its own client island
// so the Nav shell stays a server component.
const NavLinks = ({ links }: NavLinksProps) => {
  const pathname = usePathname()
  const { countryCode } = useParams()

  // Route without the leading country code, e.g. "/categories/men".
  const route =
    typeof countryCode === "string" && pathname.startsWith(`/${countryCode}`)
      ? pathname.slice(countryCode.length + 1) || "/"
      : pathname

  const isActive = (href: string) =>
    href === "/" ? route === "/" : route === href || route.startsWith(`${href}/`)

  return (
    <div className="hidden small:flex items-center gap-5 large:gap-6 text-[13px] font-semibold">
      {links.map((m) => {
        const active = isActive(m.href)
        return (
          <LocalizedClientLink
            key={m.label}
            href={m.href}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : undefined}
            className={`nav-underline transition-colors ${
              m.accent
                ? "text-accent hover:opacity-80"
                : active
                  ? "text-accent"
                  : "text-ink hover:text-accent"
            }`}
          >
            {m.label}
          </LocalizedClientLink>
        )
      })}
    </div>
  )
}

export default NavLinks
