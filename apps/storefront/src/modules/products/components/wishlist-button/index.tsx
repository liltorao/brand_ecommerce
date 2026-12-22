"use client"

import { addToWishlist, removeFromWishlist } from "@lib/data/wishlist"
import { flyToTarget } from "@lib/util/fly-to-target"
import { toast } from "@medusajs/ui"
import { useParams, useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"

// Heart toggle: a bare outline heart on product cards, a bordered square on
// the PDP (size="lg"). Optimistic
// local state; persists via the wishlist store module. On a successful *add* the
// product image flies into the wishlist icon (no toast); guests are sent to
// login instead. Rendered OUTSIDE the card's <a> so it never nests a button in a
// link.
type WishlistButtonProps = {
  productId: string
  // Product image flown into the wishlist icon on add (falls back to a neutral
  // tile when absent).
  imageUrl?: string | null
  initiallyActive?: boolean
  className?: string
  size?: "sm" | "lg"
}

const WishlistButton = ({
  productId,
  imageUrl,
  initiallyActive = false,
  className = "",
  size = "sm",
}: WishlistButtonProps) => {
  const router = useRouter()
  const { countryCode } = useParams()
  const [active, setActive] = useState(initiallyActive)
  const [isPending, startTransition] = useTransition()
  const buttonRef = useRef<HTMLButtonElement>(null)

  const cc = typeof countryCode === "string" ? countryCode : ""

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const next = !active
    setActive(next) // optimistic

    // Fire the fly-in immediately on add so it tracks the tap, not the network.
    if (next) {
      flyToTarget("wishlist", buttonRef.current, imageUrl)
    }

    startTransition(async () => {
      const res = next
        ? await addToWishlist(productId)
        : await removeFromWishlist(productId)

      if (res.ok) {
        return
      }

      setActive(!next) // rollback

      if (res.unauthenticated) {
        toast.info("Đăng nhập để lưu sản phẩm yêu thích")
        router.push(cc ? `/${cc}/account` : "/account")
      } else {
        toast.error("Có lỗi xảy ra, vui lòng thử lại")
      }
    })
  }

  const dimension =
    size === "lg"
      ? "h-[52px] w-[52px] border border-ink bg-paper"
      : "h-9 w-9"

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={active}
      aria-label={active ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
      className={`flex ${dimension} items-center justify-center transition-transform active:scale-90 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={size === "lg" ? "h-5 w-5" : "h-[18px] w-[18px]"}
        fill={active ? "#9c1c2b" : "none"}
        stroke={active ? "#9c1c2b" : "#111111"}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 20s-7-4.35-9.3-8.2C1.2 9 2.3 5.5 5.5 5.5c2 0 3.2 1.2 4 2.4.8-1.2 2-2.4 4-2.4 3.2 0 4.3 3.5 2.8 6.3C19 15.65 12 20 12 20Z" />
      </svg>
    </button>
  )
}

export default WishlistButton
