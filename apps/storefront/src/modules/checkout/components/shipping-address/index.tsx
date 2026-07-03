import { HttpTypes } from "@medusajs/types"
import { mapKeys } from "lodash"
import React, { useEffect, useMemo, useState } from "react"
import {
  VN_PHONE_PATTERN,
  VN_PHONE_TITLE,
  VN_PROVINCES,
} from "@lib/util/vn-provinces"
import AddressSelect from "../address-select"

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

const ShippingAddress = ({
  customer,
  cart,
  checked,
  onChange,
}: {
  customer: HttpTypes.StoreCustomer | null
  cart: HttpTypes.StoreCart | null
  checked: boolean
  onChange: () => void
}) => {
  const [formData, setFormData] = useState<Record<string, string>>({
    "shipping_address.first_name": cart?.shipping_address?.first_name || "",
    "shipping_address.last_name": cart?.shipping_address?.last_name || "",
    "shipping_address.address_1": cart?.shipping_address?.address_1 || "",
    // NOTE: lib/data/cart.ts#setAddresses hardcodes address_2 to "" and only
    // forwards `company` from the form, so "Phường/Xã" is bound to the
    // company field (not used for B2C addresses here) to keep it wired to
    // the real request without touching that shared action.
    "shipping_address.company": cart?.shipping_address?.company || "",
    "shipping_address.postal_code": cart?.shipping_address?.postal_code || "",
    "shipping_address.city": cart?.shipping_address?.city || "",
    "shipping_address.country_code": cart?.shipping_address?.country_code || "",
    "shipping_address.province": cart?.shipping_address?.province || "",
    "shipping_address.phone": cart?.shipping_address?.phone || "",
    email: cart?.email || "",
  })

  const countryOptions = useMemo(
    () =>
      cart?.region?.countries?.map((c) => ({
        value: c.iso_2 ?? "",
        label: c.display_name ?? c.iso_2 ?? "",
      })) ?? [],
    [cart?.region]
  )

  // check if customer has saved addresses that are in the current region
  const countriesInRegion = useMemo(
    () => cart?.region?.countries?.map((c) => c.iso_2),
    [cart?.region]
  )
  const addressesInRegion = useMemo(
    () =>
      customer?.addresses.filter(
        (a) => a.country_code && countriesInRegion?.includes(a.country_code)
      ),
    [customer?.addresses, countriesInRegion]
  )

  const setFormAddress = (
    address?: HttpTypes.StoreCartAddress,
    email?: string
  ) => {
    if (address) {
      setFormData((prevState: Record<string, string>) => ({
        ...prevState,
        "shipping_address.first_name": address?.first_name || "",
        "shipping_address.last_name": address?.last_name || "",
        "shipping_address.address_1": address?.address_1 || "",
        "shipping_address.company": address?.company || "",
        "shipping_address.postal_code": address?.postal_code || "",
        "shipping_address.city": address?.city || "",
        "shipping_address.country_code": address?.country_code || "",
        "shipping_address.province": address?.province || "",
        "shipping_address.phone": address?.phone || "",
      }))
    }

    if (email) {
      setFormData((prevState: Record<string, string>) => ({
        ...prevState,
        email: email,
      }))
    }
  }

  useEffect(() => {
    if (cart && cart.shipping_address) {
      setFormAddress(cart?.shipping_address, cart?.email)
    }

    if (cart && !cart.email && customer?.email) {
      setFormAddress(undefined, customer.email)
    }
  }, [cart])

  useEffect(() => {
    // Default to the region's only country when there is no ambiguity — the
    // dev backend's seed region ships several EU countries, but a real VN
    // deployment will have exactly one, so this keeps the field out of the
    // way in the common case.
    if (
      !formData["shipping_address.country_code"] &&
      countryOptions.length === 1
    ) {
      setFormData((prev) => ({
        ...prev,
        "shipping_address.country_code": countryOptions[0].value,
      }))
    }
  }, [countryOptions])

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
      {customer && (addressesInRegion?.length || 0) > 0 && (
        <div className="mb-1 flex flex-col gap-y-3 bg-surface rounded-[11px] p-4">
          <p className="text-xs text-muted">
            Chào {customer.first_name}, dùng địa chỉ đã lưu?
          </p>
          <AddressSelect
            addresses={customer.addresses}
            addressInput={
              mapKeys(formData, (_, key) =>
                key.replace("shipping_address.", "")
              ) as unknown as HttpTypes.StoreCartAddress
            }
            onSelect={setFormAddress}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Họ"
          name="shipping_address.last_name"
          autoComplete="family-name"
          value={formData["shipping_address.last_name"]}
          onChange={handleChange}
          required
          data-testid="shipping-last-name-input"
        />
        <Field
          label="Tên"
          name="shipping_address.first_name"
          autoComplete="given-name"
          value={formData["shipping_address.first_name"]}
          onChange={handleChange}
          required
          data-testid="shipping-first-name-input"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Số điện thoại"
          name="shipping_address.phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern={VN_PHONE_PATTERN}
          title={VN_PHONE_TITLE}
          placeholder="0901234567"
          value={formData["shipping_address.phone"]}
          onChange={handleChange}
          required
          data-testid="shipping-phone-input"
        />
        <Field
          label="Email"
          name="email"
          type="email"
          title="Nhập một địa chỉ email hợp lệ."
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
          data-testid="shipping-email-input"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-muted">
            Tỉnh/Thành phố<span className="text-accent"> *</span>
          </span>
          <select
            name="shipping_address.province"
            autoComplete="address-level1"
            value={formData["shipping_address.province"]}
            onChange={handleChange}
            required
            data-testid="shipping-province-input"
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
          label="Quận/Huyện"
          name="shipping_address.city"
          autoComplete="address-level2"
          value={formData["shipping_address.city"]}
          onChange={handleChange}
          required
          data-testid="shipping-city-input"
        />
        <Field
          label="Phường/Xã"
          name="shipping_address.company"
          value={formData["shipping_address.company"]}
          onChange={handleChange}
          data-testid="shipping-ward-input"
        />
      </div>

      <Field
        label="Địa chỉ cụ thể"
        name="shipping_address.address_1"
        autoComplete="address-line1"
        value={formData["shipping_address.address_1"]}
        onChange={handleChange}
        required
        data-testid="shipping-address-input"
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-muted">
            Quốc gia<span className="text-accent"> *</span>
          </span>
          <select
            name="shipping_address.country_code"
            autoComplete="country"
            value={formData["shipping_address.country_code"]}
            onChange={handleChange}
            required
            data-testid="shipping-country-select"
            className={inputClass}
          >
            <option value="" disabled>
              Chọn quốc gia
            </option>
            {countryOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Field
          label="Mã bưu điện"
          name="shipping_address.postal_code"
          autoComplete="postal-code"
          value={formData["shipping_address.postal_code"]}
          onChange={handleChange}
          required
          data-testid="shipping-postal-code-input"
        />
      </div>

      <label className="flex items-center gap-2.5 mt-1 cursor-pointer">
        <input
          type="checkbox"
          name="same_as_billing"
          checked={checked}
          onChange={onChange}
          data-testid="billing-address-checkbox"
          className="h-4 w-4 rounded border-line-strong accent-ink"
        />
        <span className="text-xs text-ink">
          Địa chỉ thanh toán giống địa chỉ giao hàng
        </span>
      </label>
    </div>
  )
}

export default ShippingAddress
