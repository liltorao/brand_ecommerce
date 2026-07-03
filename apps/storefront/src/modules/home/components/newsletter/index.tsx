"use client"

import { FormEvent, useState } from "react"

// Newsletter signup (design_handoff screen 01): dark bg-ink section, email
// input + CTA. This storefront has no newsletter-subscription API endpoint
// in scope, so submission validates the email client-side and shows an
// inline confirmation instead of silently no-op'ing or faking a network call.
const Newsletter = () => {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

    if (!isValidEmail) {
      setStatus("error")
      return
    }

    setStatus("success")
    setEmail("")
  }

  return (
    <section className="bg-ink text-white">
      <div className="content-container py-12 small:py-16 flex flex-col items-center text-center gap-3">
        <h2 className="text-base font-bold uppercase tracking-[0.15em]">
          Đăng ký nhận ưu đãi
        </h2>
        <p className="text-sm text-white/70">
          Giảm 10% cho đơn hàng đầu tiên
        </p>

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
            className="h-11 px-6 text-xs font-bold uppercase tracking-wide bg-accent text-white rounded-r-[11px] hover:bg-accent-600 transition-colors"
          >
            Đăng ký
          </button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className="text-xs h-4 text-white/80"
        >
          {status === "success" && "Cảm ơn bạn đã đăng ký!"}
          {status === "error" && "Vui lòng nhập email hợp lệ."}
        </p>
      </div>
    </section>
  )
}

export default Newsletter
