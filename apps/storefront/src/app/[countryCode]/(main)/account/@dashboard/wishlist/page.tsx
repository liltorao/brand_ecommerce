import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import { listWishlist } from "@lib/data/wishlist"
import Wishlist from "@modules/account/components/wishlist"

export const metadata: Metadata = {
  title: "Yêu thích",
  description: "Sản phẩm bạn đã lưu để mua sau.",
}

export default async function WishlistPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const customer = await retrieveCustomer().catch(() => null)
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  const products = await listWishlist(countryCode)

  return <Wishlist products={products} region={region} />
}
