"use client"

import { useEffect, useState } from "react"

// Black utility strip above the header. Cycles through the lines the operator
// sets in admin (passed in by the server-rendered Nav) one at a time (a single centred line reads better than a crowded
// row) and can be dismissed; the dismissal is remembered in localStorage so it
// stays closed across visits. Rendered as its own client island so the Nav
// shell stays a server component.
const STORAGE_KEY = "puzzles-announcement-dismissed"
const ROTATE_MS = 4500

const AnnouncementBar = ({ messages }: { messages: string[] }) => {
  const [visible, setVisible] = useState(true)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        setVisible(false)
      }
    } catch {}
  }, [])

  // Rotation is skipped for reduced-motion users: the first message stays put.
  useEffect(() => {
    if (!visible) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % messages.length),
      ROTATE_MS
    )
    return () => window.clearInterval(id)
  }, [visible, messages.length])

  if (!visible || !messages.length) {
    return null
  }

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(STORAGE_KEY, "1")
    } catch {}
  }

  return (
    <div className="relative bg-ink text-white">
      <p
        key={index}
        aria-live="off"
        className="animate-fade-in-top px-10 py-2 text-center text-[12px] uppercase tracking-[0.12em]"
      >
        {messages[index % messages.length]}
      </p>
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
