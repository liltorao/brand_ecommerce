import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { ROUTES } from "@lib/routes"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Newsletter from "@modules/layout/components/newsletter"

// Site footer: a black band with three link columns on the left, the
// newsletter signup on the right, then the brand line + wordmark and a
// copyright row. Link columns only point at pages that exist in the app, and
// categories without products are left out.
const GENDER_HANDLES = new Set(["men", "women"])

const columnTitle = "mb-5 text-[13px] font-medium uppercase tracking-[0.14em] text-white"
const columnLink =
  "text-[13px] uppercase tracking-[0.1em] text-white/70 transition-colors hover:text-white"

export default async function Footer() {
  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ limit: "6" }),
    listCategories({ fields: "id,name,handle,parent_category.id,products.id" }),
  ])

  const typeCategories = (productCategories || [])
    .filter(
      (c) =>
        !c.parent_category &&
        !GENDER_HANDLES.has(c.handle) &&
        (c.products?.length ?? 0) > 0
    )
    .slice(0, 6)

  const shopLinks = [
    { label: "Tất cả sản phẩm", href: ROUTES.store },
    { label: "Nam", href: ROUTES.menCategory },
    { label: "Nữ", href: ROUTES.womenCategory },
    { label: "Ưu đãi", href: ROUTES.offers },
    { label: "Về Puzzles", href: ROUTES.about },
  ]

  const accountLinks = [
    { label: "Tài khoản", href: ROUTES.account },
    { label: "Đơn hàng của tôi", href: ROUTES.accountOrders },
    { label: "Yêu thích", href: ROUTES.wishlist },
    { label: "Giỏ hàng", href: ROUTES.cart },
  ]

  return (
    <footer className="mt-16 w-full bg-ink text-white small:mt-24">
      <div className="content-container">
        <div className="flex flex-col gap-14 py-16 small:flex-row small:justify-between small:py-20">
          <div className="grid grid-cols-2 gap-x-10 gap-y-12 xsmall:grid-cols-4 small:gap-x-16">
            <div>
              <p className={columnTitle}>Mua sắm</p>
              <ul className="flex flex-col gap-3">
                {shopLinks.map((l) => (
                  <li key={l.href}>
                    <LocalizedClientLink href={l.href} className={columnLink}>
                      {l.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>

            {typeCategories.length > 0 && (
              <div>
                <p className={columnTitle}>Danh mục</p>
                <ul className="flex flex-col gap-3" data-testid="footer-categories">
                  {typeCategories.map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        href={ROUTES.category(c.handle)}
                        className={columnLink}
                        data-testid="category-link"
                      >
                        {c.name}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {collections && collections.length > 0 && (
              <div>
                <p className={columnTitle}>Bộ sưu tập</p>
                <ul className="flex flex-col gap-3">
                  {collections.map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        href={ROUTES.collection(c.handle)}
                        className={columnLink}
                      >
                        {c.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <p className={columnTitle}>Tài khoản</p>
              <ul className="flex flex-col gap-3">
                {accountLinks.map((l) => (
                  <li key={l.href}>
                    <LocalizedClientLink href={l.href} className={columnLink}>
                      {l.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Newsletter />
        </div>

        <div className="flex flex-col gap-8 pb-12 small:flex-row small:items-end small:justify-between">
          <p className="max-w-md text-[13px] uppercase leading-relaxed tracking-[0.06em] text-white/80">
            Thời trang nam nữ tối giản. Chất liệu tốt, phom dáng chuẩn, giao
            hàng toàn quốc.
          </p>
          <LocalizedClientLink
            href={ROUTES.home}
            className="font-display text-3xl uppercase leading-none tracking-[0.32em] text-white transition-opacity hover:opacity-70"
          >
            Puzzles
          </LocalizedClientLink>
        </div>

        {/* Extra bottom padding on mobile keeps the copyright clear of the
            fixed bottom tab bar. */}
        <div className="border-t border-white/15 py-6 pb-24 text-[11px] uppercase tracking-[0.1em] text-white/60 small:pb-6">
          © {new Date().getFullYear()} Puzzles. Đã đăng ký bản quyền.
        </div>
      </div>
    </footer>
  )
}
