import { MetadataRoute } from "next"

import { getBaseURL } from "@lib/util/env"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { listRegions } from "@lib/data/regions"

// Dynamic sitemap built from real Medusa data. Product/category/collection
// handles are global (only pricing differs per region), so they are fetched
// once and emitted under every country-code prefix the store serves.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseURL()

  const regions = await listRegions()
  const countryCodes = (regions ?? [])
    .flatMap((r) => r.countries?.map((c) => c.iso_2) ?? [])
    .filter((c): c is string => Boolean(c))

  if (!countryCodes.length) {
    return []
  }

  // Handles are the same across regions — page through the catalog once using
  // any available country code.
  const sampleCountry = countryCodes[0]
  const productHandles: string[] = []
  let page: number | null = 1
  while (page) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode: sampleCountry,
      queryParams: { limit: 100, fields: "handle" },
    })
    productHandles.push(
      ...response.products
        .map((p) => p.handle)
        .filter((h): h is string => Boolean(h))
    )
    page = nextPage
  }

  const [categories, collectionsRes] = await Promise.all([
    listCategories(),
    listCollections({ fields: "handle" }),
  ])
  const categoryHandles = (categories ?? [])
    .map((c) => c.handle)
    .filter((h): h is string => Boolean(h))
  const collectionHandles = (collectionsRes?.collections ?? [])
    .map((c) => c.handle)
    .filter((h): h is string => Boolean(h))

  const entries: MetadataRoute.Sitemap = []

  for (const cc of countryCodes) {
    const prefix = `${base}/${cc}`
    entries.push(
      { url: prefix, changeFrequency: "daily", priority: 1 },
      { url: `${prefix}/store`, changeFrequency: "daily", priority: 0.9 },
      { url: `${prefix}/search`, changeFrequency: "weekly", priority: 0.4 }
    )
    for (const h of categoryHandles) {
      entries.push({
        url: `${prefix}/categories/${h}`,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
    for (const h of collectionHandles) {
      entries.push({
        url: `${prefix}/collections/${h}`,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }
    for (const h of productHandles) {
      entries.push({
        url: `${prefix}/products/${h}`,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  }

  return entries
}
