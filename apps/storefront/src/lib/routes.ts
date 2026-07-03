// Named application (storefront page) routes. Single source of truth for the
// paths used in navigation config, links and client-side redirects, so a slug
// change happens in one place instead of drifting across files.
//
// Scope: STOREFRONT PAGE routes only. Medusa REST API paths used by
// sdk.client.fetch() (e.g. "/store/products") deliberately stay inline in the
// lib/data layer — they belong to the SDK/backend contract, not app routing.
//
// Paths are country-code agnostic: <LocalizedClientLink> prepends /{countryCode}.
// When calling router.push() directly, prefix the country code yourself.
export const ROUTES = {
  // Static
  home: "/",
  store: "/store",
  cart: "/cart",
  search: "/search",
  checkout: "/checkout",
  about: "/about",
  offers: "/offers",
  account: "/account",
  accountProfile: "/account/profile",
  accountAddresses: "/account/addresses",
  accountOrders: "/account/orders",
  wishlist: "/account/wishlist",
  menCategory: "/categories/men",
  womenCategory: "/categories/women",
  contact: "/contact",
  customerService: "/customer-service",
  termsOfUse: "/content/terms-of-use",
  privacyPolicy: "/content/privacy-policy",

  // Dynamic
  product: (handle: string) => `/products/${handle}`,
  category: (handle: string) => `/categories/${handle}`,
  collection: (handle: string) => `/collections/${handle}`,
  orderDetails: (id: string) => `/account/orders/details/${id}`,
  reviewForm: (orderId: string, itemId: string) =>
    `/account/reviews/${orderId}/${itemId}`,
} as const
