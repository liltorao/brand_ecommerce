"use client"

import { useState } from "react"

import Register from "@modules/account/components/register"
import Login from "@modules/account/components/login"
import { clx } from "@modules/common/components/ui"

export enum LOGIN_VIEW {
  SIGN_IN = "sign-in",
  REGISTER = "register",
}

// Screen 08 "Đăng nhập / Đăng ký" — 2-column: brand panel + tabbed form.
const LoginTemplate = () => {
  const [currentView, setCurrentView] = useState<LOGIN_VIEW>(LOGIN_VIEW.SIGN_IN)

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-[16px] border border-line bg-paper small:grid-cols-[1fr_440px]">
      <div className="relative hidden min-h-[560px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-ink to-[#2a2420] p-10 text-center small:flex">
        <span className="font-display text-3xl font-extrabold uppercase tracking-[4px] text-white">
          Puzzles
        </span>
        <p className="max-w-[240px] text-sm text-white/70">
          Thời trang thường nhật, chất liệu bền vững — dành cho phái mạnh và
          phái đẹp.
        </p>
      </div>

      <div className="flex flex-col gap-6 p-8 small:p-10">
        <span className="self-center font-display text-lg font-extrabold uppercase tracking-[3px] text-ink small:hidden">
          Puzzles
        </span>

        <div className="flex border-b border-line text-sm font-bold">
          <button
            type="button"
            onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
            className={clx(
              "flex-1 border-b-2 border-transparent pb-3 text-muted transition-colors",
              { "border-ink text-ink": currentView === LOGIN_VIEW.SIGN_IN }
            )}
          >
            ĐĂNG NHẬP
          </button>
          <button
            type="button"
            onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
            className={clx(
              "flex-1 border-b-2 border-transparent pb-3 text-muted transition-colors",
              { "border-ink text-ink": currentView === LOGIN_VIEW.REGISTER }
            )}
          >
            ĐĂNG KÝ
          </button>
        </div>

        {currentView === LOGIN_VIEW.SIGN_IN ? (
          <Login setCurrentView={setCurrentView} />
        ) : (
          <Register setCurrentView={setCurrentView} />
        )}
      </div>
    </div>
  )
}

export default LoginTemplate
