import { forwardRef } from "react"

import { VN_PROVINCES } from "@lib/util/vn-provinces"
import NativeSelect, {
  NativeSelectProps,
} from "@modules/common/components/native-select"

// Vietnam province/city dropdown for account address forms, mirroring
// CountrySelect. The 34 post-2025-merger units come from lib/util/vn-provinces.
const ProvinceSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ placeholder = "Tỉnh/Thành phố", ...props }, ref) => {
    return (
      <NativeSelect ref={ref} placeholder={placeholder} {...props}>
        {VN_PROVINCES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </NativeSelect>
    )
  }
)

ProvinceSelect.displayName = "ProvinceSelect"

export default ProvinceSelect
