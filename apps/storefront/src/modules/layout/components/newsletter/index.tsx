"use client"

import { sdk } from "@lib/config"
import { FormEvent, useState } from "react"

// Newsletter signup shown in the site footer (dark background): a serif
// heading, one line of copy and an underlined email field with a text submit.
// Persists the opt-in via the public POST /store/newsletter route (idempotent —
// re-subscribing is still a success). Merchant sees the list in admin
// "Đăng ký nhận tin"; `source` records where the signup came from.
const Newsletter = ({ source = "footer" }: { source?: string }) => {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmed = email.trim()
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)

    if (!isValidEmail) {
      setStatus("error")
      return
    }

    setStatus("loading")

    try {
      await sdk.client.fetch("/store/newsletter", {
        method: "POST",
        body: { email: trimmed, source },
      })
      setStatus("success")
      setEmail("")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div className="w-full max-w-[400px] text-white">
      <h2 className="font-display text-xl uppercase tracking-[0.04em] text-white">
        Đăng ký nhận ưu đãi
      </h2>
      <p className="mt-3 text-[13px] leading-relaxed text-white/70">
        Nhận tin về bộ sưu tập mới và các chương trình ưu đãi sớm nhất.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex items-center border-b border-white/60 focus-within:border-white"
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email của bạn
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (status !== "idle") setStatus("idle")
          }}
          placeholder="email@cuaban.com"
          className="h-11 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40 focus-visible:shadow-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-11 pl-4 text-[13px] uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-70 disabled:opacity-50"
        >
          {status === "loading" ? "Đang gửi…" : "Đăng ký"}
        </button>
      </form>

      <p
        role="status"
        aria-live="polite"
        className="mt-2 min-h-4 text-xs text-white/80"
      >
        {status === "success" && "Cảm ơn bạn đã đăng ký!"}
        {status === "error" &&
          "Email không hợp lệ hoặc có lỗi, vui lòng thử lại."}
      </p>
    </div>
  )
}

export default Newsletter
