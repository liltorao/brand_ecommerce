type RatingStarsProps = {
  rating: number // 0-5, supports halves
  size?: number
  className?: string
}

// Reusable 5-star rating glyph. Shared by the PDP header rating row and the
// reviews tab summary so both stay visually/behaviorally in sync.
const RatingStars = ({ rating, size = 14, className }: RatingStarsProps) => {
  const stars = [0, 1, 2, 3, 4]

  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className ?? ""}`}
      role="img"
      aria-label={`${rating} trên 5 sao`}
    >
      {stars.map((i) => {
        const fill = Math.min(Math.max(rating - i, 0), 1)

        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 20 20"
            aria-hidden
          >
            <defs>
              <linearGradient id={`star-fill-${i}-${size}`}>
                <stop offset={`${fill * 100}%`} stopColor="#9c1c2b" />
                <stop offset={`${fill * 100}%`} stopColor="#e0dacd" />
              </linearGradient>
            </defs>
            <path
              d="M10 1.5l2.47 5.51 6.03.58-4.53 4.06 1.32 5.93L10 14.77l-5.29 2.81 1.32-5.93L1.5 7.59l6.03-.58L10 1.5z"
              fill={`url(#star-fill-${i}-${size})`}
            />
          </svg>
        )
      })}
    </span>
  )
}

export default RatingStars
