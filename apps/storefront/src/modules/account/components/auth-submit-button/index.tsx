"use client"

import { useFormStatus } from "react-dom"
import { clx } from "@modules/common/components/ui"

// Routine-styled submit button for the login/register forms (screen 08).
// Built directly on `useFormStatus` instead of the checkout module's
// <SubmitButton> so the visual reset doesn't fight that component's own
// utility classes (variant/size), and to avoid importing from a module this
// phase doesn't own.
const AuthSubmitButton = ({
  children,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  "data-testid"?: string
}) => {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      data-testid={dataTestId}
      className={clx(
        "btn-primary h-[48px] w-full uppercase",
        pending && "opacity-70"
      )}
    >
      {pending ? "Đang xử lý..." : children}
    </button>
  )
}

export default AuthSubmitButton
