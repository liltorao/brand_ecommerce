import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type GenderTab = { key: string; label: string; href: string }

// "Tất cả / Nam / Nữ" above a collection's products. Each tab is a plain link
// that sets the `gender` search param, so the choice is server-rendered,
// shareable, and works without JavaScript.
const GenderTabs = ({
  tabs,
  active,
}: {
  tabs: GenderTab[]
  active: string
}) => (
  <nav
    aria-label="Lọc theo giới tính"
    className="mb-6 flex border-b border-line"
  >
    {tabs.map((tab) => {
      const isActive = tab.key === active
      return (
        <LocalizedClientLink
          key={tab.key}
          href={tab.href}
          scroll={false}
          aria-current={isActive ? "page" : undefined}
          className={`-mb-px flex-1 border-b-2 px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.2em] transition-colors small:flex-none small:px-8 ${
            isActive
              ? "border-ink text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {tab.label}
        </LocalizedClientLink>
      )
    })}
  </nav>
)

export default GenderTabs
