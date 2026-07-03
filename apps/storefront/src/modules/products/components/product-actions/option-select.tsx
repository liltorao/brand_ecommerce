import { HttpTypes } from "@medusajs/types"
import React from "react"
import { isColorOption, isSizeOption } from "@lib/util/product-options"
import { colorSwatchHex } from "./color-map"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (optionId: string, value: string) => void
  title: string
  disabled: boolean
  isValueDisabled?: (value: string) => boolean
  "data-testid"?: string
}

// Renders a product option as the Routine PDP expects: "Color" → swatch
// dots, "Size" → button row (sold-out sizes disabled), anything else →
// generic pill row. Shared by desktop ProductActions and the mobile sticky
// bar's option sheet.
const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  "data-testid": dataTestId,
  disabled,
  isValueDisabled,
}) => {
  const values = (option.values ?? []).map((v) => v.value)
  const isColor = isColorOption(title)
  const isSize = isSizeOption(title)

  if (isColor) {
    return (
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-ink">
          Màu sắc{current ? `: ${current}` : ""}
        </span>
        <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
          {values.map((v) => {
            const hex = colorSwatchHex(v)
            const selected = v === current

            return (
              <button
                key={v}
                type="button"
                onClick={() => updateOption(option.id, v)}
                disabled={disabled}
                aria-label={v}
                aria-pressed={selected}
                title={v}
                className={`h-8 w-8 rounded-full border transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected
                    ? "ring-2 ring-ink ring-offset-2"
                    : "ring-0 border-line-strong hover:ring-1 hover:ring-line-strong hover:ring-offset-2"
                }`}
                style={{
                  backgroundColor: hex ?? "#f2efe9",
                  borderColor: hex === "#ffffff" ? "#e0dacd" : undefined,
                }}
                data-testid="option-button"
              />
            )
          })}
        </div>
      </div>
    )
  }

  if (isSize) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-ink">
            Kích cỡ
          </span>
        </div>
        <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
          {values.map((v) => {
            const selected = v === current
            const soldOut = isValueDisabled?.(v) ?? false

            return (
              <button
                key={v}
                type="button"
                onClick={() => updateOption(option.id, v)}
                disabled={disabled || soldOut}
                aria-pressed={selected}
                title={soldOut ? `${v} — hết hàng` : v}
                className={`h-[38px] min-w-[44px] rounded-[8px] px-3 text-xs font-semibold border transition-colors disabled:cursor-not-allowed ${
                  selected
                    ? "bg-ink text-white border-ink"
                    : soldOut
                    ? "text-faint border-line line-through"
                    : "text-ink border-line-strong hover:border-ink"
                }`}
                data-testid="option-button"
              >
                {v}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-bold uppercase tracking-wide text-ink">
        {title}
      </span>
      <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
        {values.map((v) => {
          const selected = v === current
          const optionDisabled = isValueDisabled?.(v) ?? false

          return (
            <button
              key={v}
              type="button"
              onClick={() => updateOption(option.id, v)}
              disabled={disabled || optionDisabled}
              aria-pressed={selected}
              className={`h-9 rounded-[8px] px-3 text-xs font-semibold border transition-colors disabled:cursor-not-allowed disabled:text-faint disabled:border-line ${
                selected
                  ? "bg-ink text-white border-ink"
                  : "text-ink border-line-strong hover:border-ink"
              }`}
              data-testid="option-button"
            >
              {v}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OptionSelect
