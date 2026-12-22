import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

// Confirmation-page support links (order-completed-template). The order
// detail "Hỗ trợ"/"Mua lại" action row lives in order-actions instead.
const Help = () => {
  return (
    <div className="mt-4">
      <h3 className="text-sm font-bold text-ink">Cần hỗ trợ?</h3>
      <ul className="mt-2 flex flex-col gap-y-1.5 text-sm">
        <li>
          <LocalizedClientLink href={ROUTES.contact} className="text-accent underline">
            Liên hệ hỗ trợ
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink href={ROUTES.contact} className="text-accent underline">
            Đổi trả hàng
          </LocalizedClientLink>
        </li>
      </ul>
    </div>
  )
}

export default Help
