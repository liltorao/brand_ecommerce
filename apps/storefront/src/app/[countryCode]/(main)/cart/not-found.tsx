import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "404",
  description: "Đã có lỗi xảy ra",
}

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 min-h-[calc(100vh-64px)] bg-paper-warm text-center px-6">
      <h1 className="text-2xl font-bold text-ink">Không tìm thấy giỏ hàng</h1>
      <p className="text-sm text-muted max-w-sm">
        Giỏ hàng bạn đang tìm không tồn tại. Hãy xóa cookie trình duyệt và thử
        lại.
      </p>
      <LocalizedClientLink href="/" className="btn-outline mt-2">
        Về trang chủ
      </LocalizedClientLink>
    </div>
  )
}
