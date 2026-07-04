import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale,
}: ConvertToLocaleParams) => {
  // Guard against a missing/invalid amount so the UI never renders "NaN ₫"
  // (e.g. a shipping option whose price failed to resolve). Show an em dash
  // placeholder instead.
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "—"
  }

  // VND is displayed with Vietnamese grouping (199.000 ₫). Fall back to en-US
  // for other currencies (e.g. the dev seed's EUR region).
  const resolvedLocale =
    locale ?? (currency_code?.toLowerCase() === "vnd" ? "vi-VN" : "en-US")

  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(resolvedLocale, {
        style: "currency",
        currency: currency_code,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(amount)
    : amount.toString()
}
