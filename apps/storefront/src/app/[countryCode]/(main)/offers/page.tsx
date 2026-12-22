import { FREE_SHIPPING_LABEL, FREE_SHIPPING_THRESHOLD } from "@lib/util/free-shipping"
import { convertToLocale } from "@lib/util/money"
import { Metadata } from "next"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { ROUTES } from "@lib/routes"
import { hasPrice } from "@lib/util/product"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

type Props = {
  params: Promise<{ countryCode: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode } = await props.params

  return {
    title: "Ưu đãi | Puzzles",
    description:
      "Ưu đãi và quyền lợi khi mua sắm tại Puzzles: freeship, đổi trả 30 ngày, thanh toán khi nhận hàng cùng các sản phẩm nổi bật.",
    alternates: { canonical: `/${countryCode}/offers` },
  }
}

// Quyền lợi có thật (đồng bộ với thanh utility trên header) — không bịa khuyến mãi.
const BENEFITS = [
  {
    title: `Freeship đơn từ ${FREE_SHIPPING_LABEL}`,
    body: `Miễn phí giao hàng toàn quốc cho mọi đơn từ ${convertToLocale({
      amount: FREE_SHIPPING_THRESHOLD,
      currency_code: "vnd",
    })}.`,
  },
  {
    title: "Đổi trả trong 30 ngày",
    body: "Không vừa ý? Đổi hoặc trả trong vòng 30 ngày, thủ tục đơn giản.",
  },
  {
    title: "Thanh toán COD",
    body: "Thanh toán khi nhận hàng — kiểm tra sản phẩm trước khi trả tiền.",
  },
]

export default async function OffersPage(props: Props) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  let featured: HttpTypes.StoreProduct[] = []
  if (region) {
    const {
      response: { products },
    } = await listProducts({
      regionId: region.id,
      queryParams: {
        limit: 12,
        order: "-created_at",
        fields:
          "*images,*variants.calculated_price,+variants.inventory_quantity,+metadata,*categories,+created_at",
      },
    }).catch(() => ({ response: { products: [], count: 0 } }))

    featured = products.filter(hasPrice).slice(0, 8)
  }

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-ink">
        <div className="content-container flex flex-col items-center gap-4 py-16 text-center small:py-20">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            Dành cho bạn
          </span>
          <h1 className="font-display text-3xl font-normal uppercase tracking-tight text-white small:text-5xl">
            Ưu đãi &amp; Quyền lợi
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-white/70 small:text-base">
            Mua sắm tại Puzzles luôn kèm những quyền lợi thiết thực — giao nhanh,
            đổi trả dễ dàng và thanh toán khi nhận hàng.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="content-container py-14 small:py-20">
        <div className="grid gap-6 small:grid-cols-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="flex flex-col gap-2 rounded-none border border-line bg-paper p-6"
            >
              <h2 className="text-sm font-bold text-ink">{b.title}</h2>
              <p className="text-sm leading-relaxed text-muted">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && region && (
        <section className="border-t border-line bg-paper-warm">
          <div className="content-container py-14 small:py-20">
            <div className="mb-8 flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-2xl font-normal text-ink">
                  Sản phẩm nổi bật
                </h2>
                <p className="text-sm text-muted">
                  Những thiết kế mới và được yêu thích nhất tại Puzzles.
                </p>
              </div>
              <LocalizedClientLink
                href={ROUTES.store}
                className="hidden shrink-0 text-xs font-semibold uppercase tracking-wide text-accent hover:opacity-70 small:inline"
              >
                Xem tất cả →
              </LocalizedClientLink>
            </div>

            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 small:grid-cols-3 large:grid-cols-4">
              {featured.map((product) => (
                <li key={product.id}>
                  <ProductPreview product={product} region={region} isFeatured />
                </li>
              ))}
            </ul>

            <div className="mt-10 flex justify-center small:hidden">
              <LocalizedClientLink href={ROUTES.store} className="btn-outline">
                Xem tất cả sản phẩm
              </LocalizedClientLink>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
