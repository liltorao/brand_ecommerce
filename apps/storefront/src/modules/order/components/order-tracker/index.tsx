import { Check } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import { getOrderTrackerSteps } from "@modules/order/utils/order-status"

// Screen 10 "Chi tiết đơn hàng" — horizontal 4-step tracker (Đã đặt / Xác
// nhận / Đang giao / Đã giao). Done steps use the accent fill + connecting
// line, the current step glows, upcoming steps stay hollow.
const OrderTracker = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const steps = getOrderTrackerSteps(order)
  const doneSteps = steps.filter((s) => s.state === "done").length
  const progressPercent =
    steps.length > 1 ? (doneSteps / (steps.length - 1)) * 100 : 0

  return (
    <div className="border-y border-line px-6 py-6 small:px-10">
      <div className="relative mx-auto flex max-w-xl items-start justify-between">
        <div className="absolute left-[13px] right-[13px] top-[13px] h-0.5 bg-line" />
        <div
          className="absolute left-[13px] right-[13px] top-[13px] h-0.5 origin-left bg-accent transition-transform duration-500"
          style={{ transform: `scaleX(${progressPercent / 100})` }}
        />
        {steps.map((step) => (
          <div
            key={step.label}
            className="relative z-[1] flex flex-col items-center gap-2"
          >
            <span
              className={clx(
                "flex h-[26px] w-[26px] items-center justify-center rounded-full text-xs",
                {
                  "bg-accent text-white": step.state === "done",
                  "bg-accent text-white shadow-[0_0_0_4px_rgba(178,58,46,0.18)]":
                    step.state === "current",
                  "border-2 border-line bg-paper text-faint":
                    step.state === "upcoming",
                }
              )}
            >
              {step.state === "done" ? (
                <Check className="h-3.5 w-3.5" />
              ) : step.state === "current" ? (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-faint" />
              )}
            </span>
            <span
              className={clx("text-[11px] font-semibold", {
                "text-ink": step.state !== "upcoming",
                "text-faint": step.state === "upcoming",
              })}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OrderTracker
