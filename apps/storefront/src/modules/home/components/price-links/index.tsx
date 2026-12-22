import { getStorefrontContent } from "@lib/data/store-content"
import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// "Mua theo giá" shortcut row under the hero: outlined boxes that open the
// store listing pre-filtered by price band. The bands use the listing's own
// minPrice/maxPrice search params (VND, stored as-is), so every link lands on
// a real filtered result rather than a separate page. The operator sets the
// bands in admin → "Nội dung cửa hàng" and should resize them when the
// catalogue's price range moves, so each one still returns products.
const hrefFor = ({ min, max }: { min: number | null; max: number | null }) => {
  const params = new URLSearchParams()
  if (min !== null) params.set("minPrice", String(min))
  if (max !== null) params.set("maxPrice", String(max))
  return `${ROUTES.store}?${params.toString()}`
}

const PriceLinks = async () => {
  const { price_bands } = await getStorefrontContent()

  return (
    <section className="content-container py-10 small:py-14">
      <h2 className="section-label">Mua theo giá</h2>
      <ul className="mx-auto mt-6 grid max-w-[640px] grid-cols-2 gap-2 xsmall:grid-cols-4">
        {price_bands.map((band) => (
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
