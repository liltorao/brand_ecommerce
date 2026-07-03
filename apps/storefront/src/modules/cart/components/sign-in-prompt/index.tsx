import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="bg-surface rounded-[14px] px-5 py-4 flex flex-col small:flex-row items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-ink">Bạn đã có tài khoản?</h2>
        <p className="text-xs text-muted mt-0.5">
          Đăng nhập để nhận ưu đãi và trải nghiệm mua sắm tốt nhất.
        </p>
      </div>
      <LocalizedClientLink href={ROUTES.account}>
        <button
          className="btn-outline h-[38px] px-5 text-xs"
          data-testid="sign-in-button"
        >
          Đăng nhập
        </button>
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
