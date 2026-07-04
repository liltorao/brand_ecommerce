import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

// Page-level 3-step progress (design_handoff screen 05 "Thanh toán"): Giỏ
// hàng (done) → Thanh toán (current, accent) → Hoàn tất (reached only after
// placeOrder redirects to /order/[id]/confirmed, outside checkout scope).
const STEPS = [
  { label: "Giỏ hàng", state: "done" as const },
  { label: "Thanh toán", state: "current" as const },
  { label: "Hoàn tất", state: "upcoming" as const },
]

const StepBadge = ({
  index,
  state,
}: {
  index: number
  state: "done" | "current" | "upcoming"
}) => {
  if (state === "done") {
    return (
      <span className="w-[22px] h-[22px] rounded-full bg-ink text-white flex items-center justify-center text-[11px]">
        ✓
      </span>
    )
  }

  if (state === "current") {
    return (
      <span className="w-[22px] h-[22px] rounded-full bg-accent text-white flex items-center justify-center text-[11px] font-semibold">
        {index}
      </span>
    )
  }

  return (
    <span className="w-[22px] h-[22px] rounded-full border border-line-strong text-muted flex items-center justify-center text-[11px]">
      {index}
    </span>
  )
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-paper-warm relative min-h-screen">
      <div className="bg-paper border-b border-line">
        <nav className="flex h-16 items-center content-container justify-between">
          <LocalizedClientLink
            href={ROUTES.cart}
            className="flex items-center gap-x-2 text-xs font-semibold text-muted hover:text-ink transition-colors flex-1 basis-0"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={14} />
            <span className="hidden small:block">Quay lại giỏ hàng</span>
            <span className="block small:hidden">Quay lại</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="font-display font-extrabold text-sm tracking-[3px] text-ink uppercase"
            data-testid="store-link"
          >
            PUZZLES
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>

        <div className="flex items-center justify-center gap-4 py-4 text-xs font-semibold">
          {STEPS.map((step, i) => (
            <div key={step.label} className="flex items-center gap-4">
              <span
                className={
                  "flex items-center gap-2 " +
                  (step.state === "current"
                    ? "text-accent"
                    : step.state === "upcoming"
                      ? "text-muted"
                      : "text-ink")
                }
              >
                <StepBadge index={i + 1} state={step.state} />
                {step.label}
              </span>
              {i < STEPS.length - 1 && (
                <span className="w-8 h-px bg-line-strong" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
    </div>
  )
}
