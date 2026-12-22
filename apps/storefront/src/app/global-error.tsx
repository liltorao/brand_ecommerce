"use client"

import { useEffect } from "react"

// Last-resort boundary for errors thrown by the root layout itself. It
// replaces the whole document, so it must render <html> and <body> and cannot
// rely on the app's stylesheet being present — hence the inline styles.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          padding: 24,
          textAlign: "center",
          background: "#f5f5f3",
          color: "#111111",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ fontSize: 24, margin: 0 }}>Đã có lỗi xảy ra</h1>
        <p style={{ fontSize: 14, margin: 0, color: "#66665f" }}>
          Trang chưa tải được. Bạn thử lại giúp chúng tôi nhé.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            padding: "14px 28px",
            border: 0,
            background: "#111111",
            color: "#ffffff",
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          Thử lại
        </button>
      </body>
    </html>
  )
}
