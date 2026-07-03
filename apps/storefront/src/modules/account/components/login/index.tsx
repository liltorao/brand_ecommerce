import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import AuthInput from "@modules/account/components/auth-input"
import AuthSubmitButton from "@modules/account/components/auth-submit-button"
import ErrorMessage from "@modules/checkout/components/error-message"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div className="flex w-full flex-col gap-5" data-testid="login-page">
      {message?.state === "verification_required" && (
        <div className="rounded-[12px] bg-surface p-4 text-center text-sm text-ink">
          Chúng tôi đã gửi liên kết xác thực đến{" "}
          <strong>{message.email}</strong>. Vui lòng xác thực email rồi đăng
          nhập lại.
        </div>
      )}
      <form className="flex w-full flex-col gap-3.5" action={formAction}>
        <AuthInput
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          data-testid="email-input"
        />
        <AuthInput
          label="Mật khẩu"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          data-testid="password-input"
        />
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-muted">
            <input
              type="checkbox"
              defaultChecked
              className="h-3.5 w-3.5 rounded-[3px] border-line-strong accent-ink"
            />
            Ghi nhớ đăng nhập
          </label>
          <button
            type="button"
            className="font-semibold text-accent"
            title="Tính năng đang được hoàn thiện"
          >
            Quên mật khẩu?
          </button>
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <AuthSubmitButton data-testid="sign-in-button">
          Đăng nhập
        </AuthSubmitButton>
      </form>

      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line-strong" />
        hoặc tiếp tục với
        <span className="h-px flex-1 bg-line-strong" />
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          disabled
          title="Sắp ra mắt"
          className="btn-outline h-[46px] w-full cursor-not-allowed gap-2.5 text-xs opacity-60"
        >
          <span className="font-bold text-[#1877f2]">f</span> Tiếp tục với
          Facebook
        </button>
        <button
          type="button"
          disabled
          title="Sắp ra mắt"
          className="btn-outline h-[46px] w-full cursor-not-allowed gap-2.5 text-xs opacity-60"
        >
          <span className="font-bold">G</span> Tiếp tục với Google
        </button>
      </div>

      <span className="text-center text-sm text-muted">
        Chưa có tài khoản?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="font-semibold text-ink underline"
          data-testid="register-button"
        >
          Đăng ký ngay
        </button>
      </span>
    </div>
  )
}

export default Login
