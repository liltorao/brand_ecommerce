import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "404",
  description: "Không tìm thấy trang",
}

export default async function NotFound() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)] bg-paper-warm text-center px-6">
      <h1 className="text-2xl font-bold text-ink">Không tìm thấy trang</h1>
      <p className="text-sm text-muted max-w-sm">
        Trang bạn đang tìm không tồn tại.
      </p>
      <LocalizedClientLink href="/" className="btn-outline mt-2">
        Về trang chủ
      </LocalizedClientLink>
    </div>
  )
}
