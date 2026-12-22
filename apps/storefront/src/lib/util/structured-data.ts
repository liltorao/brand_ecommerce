import { HttpTypes } from "@medusajs/types"
import { getBaseURL } from "./env"

// JSON-LD builders (schema.org) for SEO rich results. Data comes from real
// Medusa entities; product ratings come from the productReview module.
const BRAND = "Puzzles"

const productUrl = (countryCode: string, handle: string) =>
  `${getBaseURL()}/${countryCode}/products/${handle}`

export function organizationJsonLd() {
  const base = getBaseURL()
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND,
    url: base,
    logo: `${base}/icons/icon-512.png`,
  }
}

export function websiteJsonLd(countryCode: string) {
  const base = getBaseURL()
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND,
    url: base,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/${countryCode}/search?query={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  }
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function productJsonLd({
  product,
  countryCode,
  averageRating = 0,
  reviewCount = 0,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
  averageRating?: number
  reviewCount?: number
}) {
  const url = productUrl(countryCode, product.handle!)

  const amounts = (product.variants ?? [])
    .map((v) => v.calculated_price?.calculated_amount)
    .filter((n): n is number => typeof n === "number")
  const price = amounts.length ? Math.min(...amounts) : null
  const currency =
    product.variants?.[0]?.calculated_price?.currency_code?.toUpperCase()

  const inStock = (product.variants ?? []).some(
    (v) => (v.inventory_quantity ?? 0) > 0 || v.allow_backorder
  )

  // Self-hosted photos are stored as storefront-relative paths; schema.org
  // needs absolute URLs.
  const absolute = (u: string) => (u.startsWith("/") ? `${getBaseURL()}${u}` : u)
  const images = (product.images ?? [])
    .map((i) => i.url)
    .filter((u): u is string => Boolean(u))
    .map(absolute)

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || product.title,
    image: images.length
      ? images
      : product.thumbnail
      ? [absolute(product.thumbnail)]
      : [],
    sku: product.variants?.[0]?.sku ?? undefined,
    brand: { "@type": "Brand", name: BRAND },
    url,
  }

  if (price != null) {
    data.offers = {
      "@type": "Offer",
      priceCurrency: currency ?? "VND",
      price: String(price),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url,
    }
  }

  if (reviewCount > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(averageRating),
      reviewCount: String(reviewCount),
    }
  }

  return data
}
