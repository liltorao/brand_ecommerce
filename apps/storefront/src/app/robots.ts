import { MetadataRoute } from "next"

import { getBaseURL } from "@lib/util/env"

// Robots policy. Private/transient areas (checkout, account, cart, order) are
// kept out of the index across every country-code prefix.
export default function robots(): MetadataRoute.Robots {
  const base = getBaseURL()

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/*/checkout", "/*/account", "/*/cart", "/*/order"],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
