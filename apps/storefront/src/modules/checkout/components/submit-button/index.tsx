"use client"

import React from "react"
import { useFormStatus } from "react-dom"

export function SubmitButton({
  children,
  variant = "primary",
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary"
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      data-testid={dataTestId}
      className={
        (variant === "primary" ? "btn-primary" : "btn-outline") +
        " disabled:opacity-60 " +
        (className || "")
      }
    >
      {pending ? "Đang xử lý…" : children}
    </button>
  )
}
