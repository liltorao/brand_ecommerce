import type { ProductReviewsResult } from "@lib/data/reviews"
import RatingStars from "./rating-stars"

type ReviewsSectionProps = {
  reviewData?: ProductReviewsResult
}

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso))
  } catch {
    return ""
  }
}

// "Đánh giá" tab — approved reviews from the productReview backend module,
// with an aggregate rating header. Empty state when there are no reviews yet.
const ReviewsSection = ({ reviewData }: ReviewsSectionProps) => {
  const reviews = reviewData?.reviews ?? []
  const count = reviewData?.count ?? 0
  const average = reviewData?.average_rating ?? 0

  if (!count) {
    return (
      <div className="flex flex-col items-center text-center gap-3 py-12">
        <RatingStars rating={0} size={22} />
        <p className="text-sm font-semibold text-ink">Chưa có đánh giá nào</p>
        <p className="text-sm text-muted max-w-sm">
          Sản phẩm này chưa có đánh giá từ khách hàng. Hãy quay lại sau khi bạn
          đã trải nghiệm sản phẩm để chia sẻ cảm nhận.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <span className="font-display text-3xl font-extrabold text-ink">
          {average.toFixed(1)}
        </span>
        <div className="flex flex-col gap-1">
          <RatingStars rating={average} size={16} />
          <span className="text-xs text-muted">{count} đánh giá</span>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-line">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-2 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                {review.is_anonymous
                  ? "Ẩn danh"
                  : review.customer_name || "Khách hàng"}
              </span>
              <span className="text-xs text-faint">
                {formatDate(review.created_at)}
              </span>
            </div>
            <RatingStars rating={review.rating} size={13} />
            {review.title && (
              <p className="text-sm font-semibold text-ink">{review.title}</p>
            )}
            {review.content && (
              <p className="text-sm leading-relaxed text-muted">
                {review.content}
              </p>
            )}
            {review.images && review.images.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-2">
                {review.images.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- user-uploaded review photos, not an optimizable app asset
                  <img
                    key={`${review.id}-${i}`}
                    src={src}
                    alt=""
                    className="h-16 w-16 rounded-[6px] object-cover"
                  />
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ReviewsSection
