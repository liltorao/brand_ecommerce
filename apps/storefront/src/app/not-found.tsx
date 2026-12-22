import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "404",
  description: "Không tìm thấy trang",
}

// Rendered for URLs outside the country segment, so it links to "/" and lets
// the middleware add the region prefix.
export default function NotFound() {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)] text-center px-6">
      <h1 className="text-2xl font-bold text-ink">Không tìm thấy trang</h1>
      <p className="text-sm text-muted max-w-sm">
        Trang bạn đang tìm không tồn tại.
      </p>
      <Link href="/" className="btn-outline mt-2">
        Về trang chủ
      </Link>
    </div>
  )
}
