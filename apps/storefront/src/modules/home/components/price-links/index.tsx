import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// "Mua theo giá" shortcut row under the hero: outlined boxes that open the
// store listing pre-filtered by price band. The bands use the listing's own
// minPrice/maxPrice search params (VND, stored as-is), so every link lands on
// a real filtered result rather than a separate page.
//
// The bands are sized to the current catalogue (roughly 199.000₫–449.000₫) so
// that each one returns products; revisit them when the price range moves.
const BANDS: { label: string; min?: number; max?: number }[] = [
  { label: "Dưới 250K", max: 250000 },
  { label: "250K – 350K", min: 250000, max: 350000 },
  { label: "350K – 400K", min: 350000, max: 400000 },
  { label: "Trên 400K", min: 400000 },
]

const hrefFor = ({ min, max }: { min?: number; max?: number }) => {
  const params = new URLSearchParams()
  if (min !== undefined) params.set("minPrice", String(min))
  if (max !== undefined) params.set("maxPrice", String(max))
  return `${ROUTES.store}?${params.toString()}`
}

const PriceLinks = () => {
  return (
    <section className="content-container py-10 small:py-14">
      <h2 className="section-label">Mua theo giá</h2>
      <ul className="mx-auto mt-6 grid max-w-[640px] grid-cols-2 gap-2 xsmall:grid-cols-4">
        {BANDS.map((band) => (
          <li key={band.label}>
            <LocalizedClientLink
              href={hrefFor(band)}
              className="flex h-11 items-center justify-center border border-ink text-[13px] uppercase tracking-[0.1em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              {band.label}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PriceLinks
