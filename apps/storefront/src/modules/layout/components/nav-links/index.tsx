"use client"

import { usePathname, useParams } from "next/navigation"
import { ReactNode, useEffect, useState } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type NavLink = {
  label: string
  href: string
  accent?: boolean
  // Optional full-width panel shown under the header while this link is
  // hovered or focused. Rendered on the server and passed in as a node.
  mega?: ReactNode
}

type NavLinksProps = {
  links: NavLink[]
}

// Client wrapper for the primary desktop menu: highlights the link matching the
// current route (usePathname strips the /{countryCode} prefix so /vn/categories/men
// matches the "NAM" entry's /categories/men href) and reveals a link's mega
// panel. Kept as its own client island so the Nav shell stays a server component.
//
// The panel is positioned against the <header> (the nearest positioned
// ancestor), so nothing between here and the header may be `relative`.
const NavLinks = ({ links }: NavLinksProps) => {
  const pathname = usePathname()
  const { countryCode } = useParams()

  // Hover alone would keep the panel open over the next page after a link
  // inside it is clicked (the pointer never left). Dismiss it on click and
  // re-arm when the pointer leaves or the route changes.
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => setDismissed(false), [pathname])

  // Route without the leading country code, e.g. "/categories/men".
  const route =
    typeof countryCode === "string" && pathname.startsWith(`/${countryCode}`)
      ? pathname.slice(countryCode.length + 1) || "/"
      : pathname

  const isActive = (href: string) =>
    href === "/" ? route === "/" : route === href || route.startsWith(`${href}/`)

  return (
    <div className="hidden small:flex h-full items-stretch gap-5 large:gap-7 text-[13px] uppercase tracking-[0.12em]">
      {links.map((m) => {
        const active = isActive(m.href)
        const link = (
          <LocalizedClientLink
            href={m.href}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : undefined}
            className={`nav-underline whitespace-nowrap transition-colors ${
              m.accent ? "text-accent" : "text-ink"
            }`}
          >
            {m.label}
          </LocalizedClientLink>
        )

        if (!m.mega) {
          return (
            <div key={m.label} className="flex items-center">
              {link}
            </div>
          )
        }

        return (
          <div
            key={m.label}
            className="group/mega flex items-center"
            onMouseLeave={() => setDismissed(false)}
          >
            {link}
            <div
              onClick={() => setDismissed(true)}
              className={`absolute inset-x-0 top-full z-40 border-b border-line bg-paper normal-case tracking-normal invisible opacity-0 transition-[opacity,visibility] duration-200 ${
                dismissed
                  ? ""
                  : "group-hover/mega:visible group-hover/mega:opacity-100 group-focus-within/mega:visible group-focus-within/mega:opacity-100"
              }`}
            >
              {m.mega}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default NavLinks
