import { listCategories } from "@lib/data/categories";
import { listCollections } from "@lib/data/collections";
import { Text, clx } from "@modules/common/components/ui";

import LocalizedClientLink from "@modules/common/components/localized-client-link";
import MedusaCTA from "@modules/layout/components/medusa-cta";

export default async function Footer() {
  const { collections } = await listCollections({
    fields: "*products",
  });
  const productCategories = await listCategories();

  return (
    <footer className="border-t border-slate-200 bg-slate-50 w-full mt-24">
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 xsmall:flex-row items-start justify-between py-20">
          <div className="max-w-[250px]">
            <LocalizedClientLink
              href="/"
              className="text-xl font-black text-slate-900 tracking-tight hover:opacity-80 transition-opacity uppercase mb-4 block"
            >
              MEDUSA <span className="text-blue-600">STORE</span>
            </LocalizedClientLink>
            <p className="text-sm text-slate-500 mt-4 leading-relaxed">
              Trải nghiệm mua sắm đẳng cấp với các sản phẩm độc quyền từ Medusa. Thiết kế hiện đại, tối ưu trải nghiệm người dùng.
            </p>
          </div>
          <div className="text-sm gap-10 md:gap-x-20 grid grid-cols-2 sm:grid-cols-3">
            {productCategories && productCategories?.length > 0 && (
              <div className="flex flex-col gap-y-4">
                <span className="font-bold text-slate-900 tracking-wide uppercase text-xs">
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
                        className="flex flex-col gap-2 text-slate-500"
                        key={c.id}
                      >
                        <LocalizedClientLink
                          className={clx(
                            "hover:text-blue-600 transition-colors",
                            children && "font-semibold text-slate-700"
                          )}
                          href={`/categories/${c.handle}`}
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
                                    className="hover:text-blue-600 transition-colors"
                                    href={`/categories/${child.handle}`}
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
                <span className="font-bold text-slate-900 tracking-wide uppercase text-xs">
                  Bộ Sưu Tập
                </span>
                <ul
                  className={clx(
                    "flex flex-col gap-y-3 text-slate-500",
                    {
                      "grid grid-cols-2 gap-x-4": (collections?.length || 0) > 3,
                    }
                  )}
                >
                  {collections?.slice(0, 6).map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        className="hover:text-blue-600 transition-colors"
                        href={`/collections/${c.handle}`}
                      >
                        {c.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-y-4">
              <span className="font-bold text-slate-900 tracking-wide uppercase text-xs">Liên Kết</span>
              <ul className="flex flex-col gap-y-3 text-slate-500">
                <li>
                  <a
                    href="https://github.com/medusajs"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-blue-600 transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://docs.medusajs.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-blue-600 transition-colors"
                  >
                    Tài Liệu Hướng Dẫn
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/medusajs/dtc-starter"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-blue-600 transition-colors"
                  >
                    Mã Nguồn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="flex flex-col small:flex-row w-full mb-10 pt-8 border-t border-slate-200 justify-between items-center text-slate-500 gap-y-4">
          <Text className="text-xs">
            © {new Date().getFullYear()} Medusa Store. All rights reserved.
          </Text>
          <MedusaCTA />
        </div>
      </div>
    </footer>
  );
}
