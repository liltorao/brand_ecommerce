import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Split feature banners (design_handoff screen 01): "Bộ sưu tập NAM" / "NỮ".
// No campaign photography ships with this handoff, so each side uses an
// ink/paper-warm editorial block with large display type instead of a fake
// image URL — same "text-forward tile" pattern already used by CategoryGrid.
const PANELS = [
  {
    key: "nam",
    label: "Bộ sưu tập NAM",
    description: "Áo, quần, phụ kiện dành cho phái mạnh.",
    href: ROUTES.menCategory,
    tone: "dark" as const,
  },
  {
    key: "nu",
    label: "Bộ sưu tập NỮ",
    description: "Thiết kế tối giản, tôn dáng cho phái đẹp.",
    href: ROUTES.womenCategory,
    tone: "light" as const,
  },
]

const GenderBanners = () => {
  return (
    <section className="content-container pb-8 small:pb-12">
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
        {PANELS.map((panel) => (
          <LocalizedClientLink
            key={panel.key}
            href={panel.href}
            className={
              panel.tone === "dark"
                ? "group relative flex h-56 small:h-64 flex-col justify-end overflow-hidden bg-ink p-6 small:p-8"
                : "group relative flex h-56 small:h-64 flex-col justify-end overflow-hidden bg-paper-deep border border-line p-6 small:p-8"
            }
          >
            <h3
              className={
                panel.tone === "dark"
                  ? "font-display text-2xl small:text-3xl font-extrabold tracking-tight text-white"
                  : "font-display text-2xl small:text-3xl font-extrabold tracking-tight text-ink"
              }
            >
              {panel.label}
            </h3>
            <p
              className={
                panel.tone === "dark"
                  ? "mt-2 text-sm text-white/80"
                  : "mt-2 text-sm text-muted"
              }
            >
              {panel.description}
            </p>
            <span
              className={
                panel.tone === "dark"
                  ? "mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-white group-hover:gap-3 transition-all w-fit"
                  : "mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-ink group-hover:gap-3 transition-all w-fit"
              }
            >
              Mua ngay →
            </span>
          </LocalizedClientLink>
        ))}
      </div>
    </section>
  )
}

export default GenderBanners
