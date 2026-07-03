import React from "react"

import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

// Screen 06 "Tài khoản" shell — warm background, sidebar (avatar/tier +
// menu) next to the content card. Wraps every /account/* page, including
// login (no sidebar shown until authenticated).
const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="min-h-[70vh] bg-paper-warm py-10" data-testid="account-page">
      <div className="content-container max-w-6xl">
        {customer ? (
          <div className="grid grid-cols-1 gap-6 small:grid-cols-[260px_1fr]">
            <div>
              <AccountNav customer={customer} />
            </div>
            <div className="min-w-0 flex-1 overflow-hidden rounded-[16px] bg-paper small:border small:border-line">
              <div className="p-6 small:p-8">{children}</div>
            </div>
          </div>
        ) : (
          children
        )}

        {customer && (
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 small:flex-row small:items-end">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Cần hỗ trợ?
              </h3>
              <span className="text-sm text-muted">
                Xem câu hỏi thường gặp hoặc liên hệ đội ngũ chăm sóc khách hàng.
              </span>
            </div>
            <LocalizedClientLink
              href={ROUTES.customerService}
              className="text-sm font-semibold text-accent underline"
            >
              Chăm sóc khách hàng
            </LocalizedClientLink>
          </div>
        )}
      </div>
    </div>
  )
}

export default AccountLayout
