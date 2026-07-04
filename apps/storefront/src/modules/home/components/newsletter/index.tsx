"use client"

import { sdk } from "@lib/config"
import { FormEvent, useState } from "react"

// Newsletter signup (design_handoff screen 01): dark bg-ink section, email
// input + CTA. Persists the opt-in via the public POST /store/newsletter route
// (idempotent — re-subscribing is still a success). Merchant sees the list in
// admin "Đăng ký nhận tin".
const Newsletter = () => {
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
        body: { email: trimmed, source: "home" },
      })
      setStatus("success")
      setEmail("")
    } catch {
      setStatus("error")
    }
  }

  return (
    <section className="bg-ink text-white">
      <div className="content-container py-12 small:py-16 flex flex-col items-center text-center gap-3">
        <h2 className="text-base font-bold uppercase tracking-[0.15em]">
          Đăng ký nhận ưu đãi
        </h2>
        <p className="text-sm text-white/70">Giảm 10% cho đơn hàng đầu tiên</p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-3 flex w-full max-w-md"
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
            placeholder="Nhập email của bạn"
            className="flex-1 h-11 px-4 text-sm text-ink bg-white rounded-l-[11px] outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="h-11 px-6 text-xs font-bold uppercase tracking-wide bg-accent text-white rounded-r-[11px] hover:bg-accent-600 transition-colors disabled:opacity-60"
          >
            {status === "loading" ? "Đang gửi…" : "Đăng ký"}
          </button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className="text-xs h-4 text-white/80"
        >
          {status === "success" && "Cảm ơn bạn đã đăng ký!"}
          {status === "error" &&
            "Email không hợp lệ hoặc có lỗi, vui lòng thử lại."}
        </p>
      </div>
    </section>
  )
}

export default Newsletter
