import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Ngoại tuyến — Puzzles",
}

// Offline fallback served by the service worker when a navigation fails and
// no cached copy exists. Intentionally static and dependency-free.
export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-paper-warm px-6 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-surface text-4xl">
        ⚡
      </div>
      <h1 className="font-display text-2xl font-extrabold text-ink">
        Bạn đang ngoại tuyến
      </h1>
      <p className="max-w-xs text-sm text-muted">
        Không có kết nối mạng. Kiểm tra lại đường truyền rồi thử tải lại trang.
      </p>
      <a
        href="/"
        className="mt-2 flex h-12 items-center justify-center rounded-xl bg-ink px-8 text-sm font-semibold text-white"
      >
        Thử lại
      </a>
    </div>
  )
}
