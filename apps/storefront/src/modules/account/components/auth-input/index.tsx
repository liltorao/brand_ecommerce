"use client"

import React, { useState } from "react"
import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type AuthInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

// Screen 08 login/register field — plain labeled input on a warm background,
// with a show/hide toggle for password fields. Deliberately bypasses the
// shared `modules/common/components/input` (floating-label, ui-* tokens)
// since this phase doesn't own that file and its look doesn't match the
// Routine auth screen.
const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, className: _className, type, required, name, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === "password"

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={name} className="text-xs font-semibold text-muted">
          {label}
          {required && <span className="text-accent"> *</span>}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={name}
            name={name}
            type={isPassword && showPassword ? "text" : type}
            required={required}
            className="h-[46px] w-full rounded-[12px] border border-line-strong bg-paper-warm px-4 text-sm text-ink placeholder:text-faint focus:border-ink focus:outline-none"
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
              tabIndex={-1}
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

AuthInput.displayName = "AuthInput"

export default AuthInput
