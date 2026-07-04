import { HttpTypes } from "@medusajs/types"
import React, { useState } from "react"
import {
  VN_PHONE_PATTERN,
  VN_PHONE_TITLE,
  VN_PROVINCES,
} from "@lib/util/vn-provinces"

const inputClass =
  "h-[42px] w-full rounded-[11px] border border-line-strong bg-paper-warm px-3.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-ink transition-colors"

const Field = ({
  label,
  name,
  required,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
}) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-[11px] font-semibold text-muted">
      {label}
      {required && <span className="text-accent"> *</span>}
    </span>
    <input name={name} required={required} className={inputClass} {...props} />
  </label>
)

const BillingAddress = ({ cart }: { cart: HttpTypes.StoreCart | null }) => {
  const [formData, setFormData] = useState<Record<string, string>>({
    "billing_address.first_name": cart?.billing_address?.first_name || "",
    "billing_address.last_name": cart?.billing_address?.last_name || "",
    "billing_address.address_1": cart?.billing_address?.address_1 || "",
    "billing_address.company": cart?.billing_address?.company || "",
    "billing_address.postal_code": cart?.billing_address?.postal_code || "",
    // 2-tier VN address: `province` = Tỉnh/Thành phố, `city` = Phường/Xã.
    "billing_address.city": cart?.billing_address?.city || "",
    "billing_address.country_code":
      cart?.billing_address?.country_code || "vn",
    "billing_address.province": cart?.billing_address?.province || "",
    "billing_address.phone": cart?.billing_address?.phone || "",
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Họ"
          name="billing_address.last_name"
          autoComplete="family-name"
          value={formData["billing_address.last_name"]}
          onChange={handleChange}
          required
          data-testid="billing-last-name-input"
        />
        <Field
          label="Tên"
          name="billing_address.first_name"
          autoComplete="given-name"
          value={formData["billing_address.first_name"]}
          onChange={handleChange}
          required
          data-testid="billing-first-name-input"
        />
      </div>

      <Field
        label="Địa chỉ cụ thể"
        name="billing_address.address_1"
        autoComplete="address-line1"
        value={formData["billing_address.address_1"]}
        onChange={handleChange}
        required
        data-testid="billing-address-input"
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-muted">
            Tỉnh/Thành phố<span className="text-accent"> *</span>
          </span>
          <select
            name="billing_address.province"
            autoComplete="address-level1"
            value={formData["billing_address.province"]}
            onChange={handleChange}
            required
            data-testid="billing-province-input"
            className={inputClass}
          >
            <option value="" disabled>
              Chọn Tỉnh/Thành
            </option>
            {VN_PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <Field
          label="Phường/Xã"
          name="billing_address.city"
          autoComplete="address-level2"
          placeholder="VD: Phường Bến Nghé"
          value={formData["billing_address.city"]}
          onChange={handleChange}
          required
          data-testid="billing-ward-input"
        />
      </div>

      {/* VN-only: country is fixed, submitted via a hidden field. */}
      <input
        type="hidden"
        name="billing_address.country_code"
        value={formData["billing_address.country_code"] || "vn"}
        readOnly
      />
      <Field
        label="Mã bưu điện (không bắt buộc)"
        name="billing_address.postal_code"
        autoComplete="postal-code"
        value={formData["billing_address.postal_code"]}
        onChange={handleChange}
        data-testid="billing-postal-input"
      />

      <Field
        label="Số điện thoại"
        name="billing_address.phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        pattern={VN_PHONE_PATTERN}
        title={VN_PHONE_TITLE}
        placeholder="0901234567"
        value={formData["billing_address.phone"]}
        onChange={handleChange}
        data-testid="billing-phone-input"
      />
    </div>
  )
}

export default BillingAddress
