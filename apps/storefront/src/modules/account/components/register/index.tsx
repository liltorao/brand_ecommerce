import { useActionState } from "react"
import AuthInput from "@modules/account/components/auth-input"
import AuthSubmitButton from "@modules/account/components/auth-submit-button"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { ROUTES } from "@lib/routes"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div className="flex w-full flex-col gap-5" data-testid="register-page">
      {message?.state === "verification_required" && (
        <div className="rounded-[12px] bg-surface p-4 text-center text-sm text-ink">
          Chúng tôi đã gửi liên kết xác thực đến{" "}
          <strong>{message.email}</strong>. Vui lòng kiểm tra hộp thư rồi
          đăng nhập.
        </div>
      )}
      <form className="flex w-full flex-col gap-3.5" action={formAction}>
        <div className="grid grid-cols-2 gap-3.5">
          <AuthInput
            label="Họ"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <AuthInput
            label="Tên"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
        </div>
        <AuthInput
          label="Email"
          name="email"
          required
          type="email"
          autoComplete="email"
          data-testid="email-input"
        />
        <AuthInput
          label="Số điện thoại"
          name="phone"
          type="tel"
          autoComplete="tel"
          data-testid="phone-input"
        />
        <AuthInput
          label="Mật khẩu"
          name="password"
          required
          type="password"
          autoComplete="new-password"
          data-testid="password-input"
        />
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <p className="text-xs text-muted">
          Bằng việc tạo tài khoản, bạn đồng ý với{" "}
          <LocalizedClientLink
            href={ROUTES.privacyPolicy}
            className="underline"
          >
            Chính sách bảo mật
          </LocalizedClientLink>{" "}
          và{" "}
          <LocalizedClientLink
            href={ROUTES.termsOfUse}
            className="underline"
          >
            Điều khoản sử dụng
          </LocalizedClientLink>{" "}
          của Routine.
        </p>
        <AuthSubmitButton data-testid="register-button">
          Đăng ký
        </AuthSubmitButton>
      </form>
      <span className="text-center text-sm text-muted">
        Đã có tài khoản?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="font-semibold text-ink underline"
        >
          Đăng nhập
        </button>
      </span>
    </div>
  )
}

export default Register
