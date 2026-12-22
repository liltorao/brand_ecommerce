// "Fly to target" micro-interaction: a shrinking clone of the product image
// arcs from the tapped control into the on-screen cart / wishlist icon. Pure DOM
// + Web Animations API so any client component can trigger it without extra
// React state or a portal. Replaces the old add-to-cart / add-to-wishlist toasts.
//
// Targets are located by `[data-fly-target="cart"|"wishlist"]`; whichever match
// is actually visible at the current breakpoint wins (header icon on desktop,
// bottom-nav tab on mobile). No-ops when reduced-motion is on or no target is
// visible, so the underlying add still works — the animation is enhancement only.

type FlyTarget = "cart" | "wishlist"

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const visibleTarget = (name: FlyTarget): HTMLElement | null => {
  const els = Array.from(
    document.querySelectorAll<HTMLElement>(`[data-fly-target="${name}"]`)
  )
  return (
    els.find((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }) ?? null
  )
}

export const flyToTarget = (
  target: FlyTarget,
  source: HTMLElement | null | undefined,
  imageUrl?: string | null
): void => {
  if (typeof window === "undefined" || prefersReducedMotion()) return
  if (!source) return

  const dest = visibleTarget(target)
  if (!dest) return

  const from = source.getBoundingClientRect()
  const to = dest.getBoundingClientRect()
  if (from.width === 0) return

  // Start around the source size, capped so a wide button / large gallery image
  // doesn't fling a huge tile across the screen.
  const size = Math.min(from.width, from.height || from.width, 120)
  const startX = from.left + from.width / 2 - size / 2
  const startY = from.top + from.height / 2 - size / 2

  const flyer = document.createElement("div")
  flyer.setAttribute("aria-hidden", "true")
  flyer.style.position = "fixed"
  flyer.style.left = `${startX}px`
  flyer.style.top = `${startY}px`
  flyer.style.width = `${size}px`
  flyer.style.height = `${size}px`
  flyer.style.borderRadius = "10px"
  flyer.style.zIndex = "9999"
  flyer.style.pointerEvents = "none"
  flyer.style.backgroundColor = "#e3e3df"
  flyer.style.backgroundSize = "cover"
  flyer.style.backgroundPosition = "center"
  flyer.style.boxShadow = "0 8px 24px -12px rgba(0,0,0,.35)"
  flyer.style.willChange = "transform, opacity"
  if (imageUrl) flyer.style.backgroundImage = `url("${imageUrl}")`
  document.body.appendChild(flyer)

  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)

  const anim = flyer.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      {
        // Rise into an arc at the midpoint before diving toward the icon.
        transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 44}px) scale(0.55)`,
        opacity: 0.95,
        offset: 0.6,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.35 },
    ],
    { duration: 700, easing: "cubic-bezier(0.5, 0, 0.75, 0.35)" }
  )

  anim.onfinish = () => {
    flyer.remove()
    // Pop the destination icon so the arrival reads clearly.
    dest.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.32)" },
        { transform: "scale(1)" },
      ],
      { duration: 320, easing: "ease-out" }
    )
  }
}
