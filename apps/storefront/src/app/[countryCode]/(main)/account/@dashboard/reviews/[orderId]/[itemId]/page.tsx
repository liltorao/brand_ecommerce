import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveOrder } from "@lib/data/orders"
import ReviewTemplate from "@modules/account/components/reviews/review-template"

export const metadata: Metadata = {
  title: "Viết đánh giá",
  description: "Chia sẻ cảm nhận của bạn về sản phẩm đã mua.",
}

type Props = {
  params: Promise<{ orderId: string; itemId: string }>
}

export default async function WriteReviewPage(props: Props) {
  const { orderId, itemId } = await props.params
  const order = await retrieveOrder(orderId).catch(() => null)
  const item = order?.items?.find((i) => i.id === itemId)

  if (!order || !item) {
    notFound()
  }

  return <ReviewTemplate order={order} item={item} />
}
