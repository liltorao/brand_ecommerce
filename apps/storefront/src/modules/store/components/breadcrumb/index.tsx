import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type BreadcrumbItem = {
  label: string
  href?: string
}

// Shared breadcrumb strip for PLP-style pages (store / category / collection):
// "Trang chủ / Nam / Áo thun" per wireframe screen 02.
export default function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {item.href ? (
            <LocalizedClientLink
              href={item.href}
              className="hover:text-ink transition-colors"
            >
              {item.label}
            </LocalizedClientLink>
          ) : (
            <span className="font-semibold text-ink">{item.label}</span>
          )}
          {index < items.length - 1 && <span className="mx-1.5">/</span>}
        </span>
      ))}
    </nav>
  )
}
