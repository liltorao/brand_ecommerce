"use client"

// Shared body for route error boundaries: says what happened in plain words
// and offers the two useful ways out (retry the render, or go home). The
// error itself is never shown to shoppers — it may carry internals.
const ErrorState = ({ reset }: { reset: () => void }) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold text-ink">Đã có lỗi xảy ra</h1>
      <p className="max-w-sm text-sm text-muted">
        Trang chưa tải được. Bạn thử lại giúp chúng tôi nhé — giỏ hàng của bạn
        vẫn được giữ nguyên.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Thử lại
        </button>
        <a href="/" className="btn-outline">
          Về trang chủ
        </a>
      </div>
    </div>
  )
}

export default ErrorState
