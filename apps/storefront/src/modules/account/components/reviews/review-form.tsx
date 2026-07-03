"use client"

import { useState } from "react"
import { Star, StarSolid } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { createProductReview } from "@lib/data/reviews"

const RATING_LABELS = ["", "Tệ", "Không hài lòng", "Bình thường", "Hài lòng", "Tuyệt vời"]

const MAX_IMAGES = 3

type ReviewFormProps = {
  productId: string
  orderId: string
  itemId: string
}

// Screen 11 "Đánh giá" form — persists to the productReview backend module.
// New reviews start in "pending" moderation status (admin approves before
// they appear on the PDP). Image upload UI is present but not sent: there's no
// media-upload pipeline yet, so local object URLs would not persist.
const ReviewForm = ({ productId, orderId: _orderId, itemId: _itemId }: ReviewFormProps) => {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [images, setImages] = useState<string[]>([])
  const [comment, setComment] = useState("")
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayRating = hoverRating || rating

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(
      0,
      MAX_IMAGES - images.length
    )
    if (!files.length) return
    setImages((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))])
    e.target.value = ""
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (rating === 0) {
      setError("Vui lòng chọn số sao đánh giá.")
      return
    }
    if (!productId) {
      setError("Không xác định được sản phẩm để đánh giá.")
      return
    }

    setError(null)
    setSubmitting(true)

    const result = await createProductReview(productId, {
      rating,
      content: comment.trim() || null,
      is_anonymous: isAnonymous,
    })

    setSubmitting(false)

    if (!result.ok) {
      setError(result.error ?? "Không thể gửi đánh giá.")
      return
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-[12px] bg-surface p-6 text-center">
        <p className="text-sm font-semibold text-ink">Cảm ơn bạn đã đánh giá!</p>
        <p className="text-xs text-muted">
          Đánh giá của bạn đã được gửi và đang chờ duyệt. Nội dung sẽ hiển thị
          trên trang sản phẩm sau khi được kiểm duyệt.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 pb-24 small:pb-0">
      <div className="text-center">
        <p className="mb-3 text-sm font-bold text-ink">
          Bạn thấy sản phẩm thế nào?
        </p>
        <div className="flex justify-center gap-1.5">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoverRating(value)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`${value} sao`}
              className="transition-transform hover:scale-110"
            >
              {value <= displayRating ? (
                <StarSolid width={34} height={34} color="#b23a2e" />
              ) : (
                <Star width={34} height={34} color="#e0dacd" />
              )}
            </button>
          ))}
        </div>
        {displayRating > 0 && (
          <p className="mt-2 text-sm font-semibold text-accent">
            {RATING_LABELS[displayRating]}
          </p>
        )}
      </div>

      <div>
        <p className="mb-3 text-xs font-bold text-ink">Thêm hình ảnh</p>
        <div className="flex gap-3">
          {images.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- local object URL preview, not a remote/optimizable asset
            <img
              key={src}
              src={src}
              alt=""
              className="h-[76px] w-[76px] rounded-[4px] object-cover"
            />
          ))}
          {images.length < MAX_IMAGES && (
            <label className="flex h-[76px] w-[76px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[4px] border border-dashed border-line-strong text-[10px] text-muted">
              <span className="text-xl leading-none">＋</span>
              Ảnh
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageAdd}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-bold text-ink">Nhận xét của bạn</p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Chia sẻ cảm nhận về chất liệu, form dáng, kích cỡ..."
          rows={4}
          className="w-full rounded-[12px] border border-line-strong bg-paper-warm p-3.5 text-sm text-ink placeholder:text-faint focus:border-ink focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-2.5 text-xs text-muted">
        <span
          role="checkbox"
          aria-checked={isAnonymous}
          onClick={() => setIsAnonymous((v) => !v)}
          className={clx(
            "flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[3px]",
            isAnonymous ? "bg-ink" : "border border-line-strong"
          )}
        >
          {isAnonymous && <span className="text-[10px] text-white">✓</span>}
        </span>
        Đánh giá ẩn danh
      </label>

      {error && <p className="text-xs text-accent">{error}</p>}

      {/* Desktop: inline submit. Mobile: sticky bottom bar (hi-fi screen 11). */}
      <button
        type="submit"
        disabled={submitting}
        className="btn-primary hidden h-[48px] w-full uppercase disabled:opacity-60 small:flex"
      >
        {submitting ? "Đang gửi..." : "Gửi đánh giá"}
      </button>
      <div className="sticky-bottom-bar small:hidden px-4 pt-3">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary h-[52px] w-full uppercase disabled:opacity-60"
        >
          {submitting ? "Đang gửi..." : "Gửi đánh giá"}
        </button>
      </div>
    </form>
  )
}

export default ReviewForm
