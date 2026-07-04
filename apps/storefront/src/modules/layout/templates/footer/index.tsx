import { listCategories } from "@lib/data/categories";
import { listCollections } from "@lib/data/collections";
import { ROUTES } from "@lib/routes"
import { Text, clx } from "@modules/common/components/ui";

import LocalizedClientLink from "@modules/common/components/localized-client-link";
import MedusaCTA from "@modules/layout/components/medusa-cta";

export default async function Footer() {
  const { collections } = await listCollections({
    fields: "*products",
  });
  const productCategories = await listCategories();

  return (
    <footer className="border-t border-ink-line bg-ink-surface w-full mt-24">
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 xsmall:flex-row items-start justify-between py-20">
          <div className="max-w-[250px]">
            <LocalizedClientLink
              href="/"
              className="font-display text-xl font-extrabold text-ink uppercase tracking-[0.15em] hover:opacity-80 transition-opacity mb-4 block"
            >
              PUZZLES
            </LocalizedClientLink>
            <p className="text-sm text-ink-muted mt-4 leading-relaxed">
              Thời trang nam nữ hiện đại. Chất liệu tốt, phom dáng chuẩn, trải nghiệm mua sắm mượt mà.
            </p>
          </div>
          <div className="text-sm gap-10 md:gap-x-20 grid grid-cols-2 sm:grid-cols-3">
            {productCategories && productCategories?.length > 0 && (
              <div className="flex flex-col gap-y-4">
                <span className="font-bold text-ink tracking-wide uppercase text-xs">
                  Danh Mục
                </span>
                <ul
                  className="flex flex-col gap-y-3"
                  data-testid="footer-categories"
                >
                  {productCategories?.slice(0, 6).map((c) => {
                    if (c.parent_category) {
                      return;
                    }

                    const children =
                      c.category_children?.map((child) => ({
                        name: child.name,
                        handle: child.handle,
                        id: child.id,
                      })) || null;

                    return (
                      <li
                        className="flex flex-col gap-2 text-ink-muted"
                        key={c.id}
                      >
                        <LocalizedClientLink
                          className={clx(
                            "hover:text-brand transition-colors",
                            children && "font-semibold text-ink"
                          )}
                          href={ROUTES.category(c.handle)}
                          data-testid="category-link"
                        >
                          {c.name}
                        </LocalizedClientLink>
                        {children && (
                          <ul className="flex flex-col ml-3 gap-y-2 mt-1">
                            {children &&
                              children.map((child) => (
                                <li key={child.id}>
                                  <LocalizedClientLink
                                    className="hover:text-brand transition-colors"
                                    href={ROUTES.category(child.handle)}
                                    data-testid="category-link"
                                  >
                                    {child.name}
                                  </LocalizedClientLink>
                                </li>
                              ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {collections && collections.length > 0 && (
              <div className="flex flex-col gap-y-4">
                <span className="font-bold text-ink tracking-wide uppercase text-xs">
                  Bộ Sưu Tập
                </span>
                <ul
                  className={clx(
                    "flex flex-col gap-y-3 text-ink-muted",
                    {
                      "grid grid-cols-2 gap-x-4": (collections?.length || 0) > 3,
                    }
                  )}
                >
                  {collections?.slice(0, 6).map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        className="hover:text-brand transition-colors"
                        href={ROUTES.collection(c.handle)}
                      >
                        {c.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-y-4">
              <span className="font-bold text-ink tracking-wide uppercase text-xs">Liên Kết</span>
              <ul className="flex flex-col gap-y-3 text-ink-muted">
                <li>
                  <a
                    href="https://github.com/medusajs"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://docs.medusajs.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand transition-colors"
                  >
                    Tài Liệu Hướng Dẫn
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/medusajs/dtc-starter"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand transition-colors"
                  >
                    Mã Nguồn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="flex flex-col small:flex-row w-full mb-10 pt-8 border-t border-ink-line justify-between items-center text-ink-muted gap-y-4">
          <Text className="text-xs">
            © {new Date().getFullYear()} Medusa Store. All rights reserved.
          </Text>
          <MedusaCTA />
        </div>
      </div>
    </footer>
  );
}
