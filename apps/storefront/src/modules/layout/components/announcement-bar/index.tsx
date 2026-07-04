"use client"

import { useEffect, useState } from "react"

// Dark utility strip (design_handoff wireframe screen 01) with a dismiss ✕.
// The dismissal is remembered in localStorage so it stays closed across visits.
// Rendered as its own client island so the Nav shell stays a server component.
const STORAGE_KEY = "puzzles-announcement-dismissed"

const AnnouncementBar = () => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        setVisible(false)
      }
    } catch {}
  }, [])

  if (!visible) {
    return null
  }

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(STORAGE_KEY, "1")
    } catch {}
  }

  return (
    <div className="relative bg-ink text-white text-[11px] tracking-[0.04em]">
      <div className="content-container flex items-center justify-center gap-2 py-1.5 px-8 text-center">
        FREESHIP đơn từ 500K · Tích điểm thành viên · Đổi trả trong 30 ngày
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Đóng thông báo"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 transition-colors hover:text-white"
      >
        ✕
      </button>
    </div>
  )
}

export default AnnouncementBar
