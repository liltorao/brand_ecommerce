import { getStorefrontContent } from "@lib/data/store-content"
import { HttpTypes } from "@medusajs/types"
import { ReactNode } from "react"

type ProductDetailsProps = {
  product: HttpTypes.StoreProduct
}

// Stacked disclosure panels under the buy box: description (open by default),
// material/specs and delivery & returns. Native <details> keeps this a server
// component — no client state needed, and the content stays in the HTML for
// search engines even while collapsed.
const ProductDetails = async ({ product }: ProductDetailsProps) => {
  const { free_shipping_label } = await getStorefrontContent()

  return (
    <div className="border-b border-line">
      <Panel title="Mô tả sản phẩm" defaultOpen>
        {product.description ? (
          <p className="whitespace-pre-line">{product.description}</p>
        ) : (
          <p className="text-muted">Đang cập nhật mô tả sản phẩm.</p>
        )}
      </Panel>

      <Panel title="Chất liệu & thông số">
        <MaterialRows product={product} />
      </Panel>

      <Panel title="Giao hàng & đổi trả">
        <ul className="flex flex-col gap-2">
          <li>Giao nhanh toàn quốc. Freeship cho đơn từ {free_shipping_label}.</li>
          <li>Đổi trả trong 30 ngày — miễn phí, không cần lý do.</li>
          <li>Thanh toán khi nhận hàng (COD) hoặc chuyển khoản.</li>
          <li>Sản phẩm được kiểm định trước khi giao.</li>
        </ul>
      </Panel>
    </div>
  )
}

const Panel = ({
  title,
  defaultOpen,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}) => (
  <details className="group border-t border-line" open={defaultOpen}>
    <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[13px] uppercase tracking-[0.12em] text-ink [&::-webkit-details-marker]:hidden">
      {title}
      <span aria-hidden className="text-lg leading-none font-light">
        <span className="group-open:hidden">+</span>
        <span className="hidden group-open:inline">−</span>
      </span>
    </summary>
    <div className="pb-6 text-sm leading-relaxed text-ink">{children}</div>
  </details>
)

const MaterialRows = ({ product }: ProductDetailsProps) => {
  const rows: { label: string; value: string }[] = []

  if (product.material) {
    rows.push({ label: "Chất liệu", value: product.material })
  }
  if (product.origin_country) {
    rows.push({ label: "Xuất xứ", value: product.origin_country })
  }
  if (product.weight) {
    rows.push({ label: "Trọng lượng", value: `${product.weight}g` })
  }
  if (product.length && product.width && product.height) {
    rows.push({
      label: "Kích thước đóng gói",
      value: `${product.length} x ${product.width} x ${product.height} cm`,
    })
  }

  if (!rows.length) {
    return (
      <p className="text-muted">Thông tin chất liệu đang được cập nhật.</p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex justify-between gap-4 border-b border-line pb-3"
        >
          <span className="text-muted">{row.label}</span>
          <span className="text-right text-ink">{row.value}</span>
        </div>
      ))}
      <p className="pt-1 text-xs text-muted">
        Thông tin bảo quản tham khảo, vui lòng xem thêm trên nhãn mác sản
        phẩm.
      </p>
    </div>
  )
}

export default ProductDetails
