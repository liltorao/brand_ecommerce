import { Button, Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="bg-indigo-50/50 border border-indigo-100/60 p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-y-4 shadow-[0_4px_20px_-4px_rgba(79,70,229,0.05)]">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-indigo-100 flex-shrink-0">
          <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <Heading level="h2" className="text-lg font-bold text-indigo-950">
            Bạn đã có tài khoản?
          </Heading>
          <Text className="text-sm font-medium text-indigo-900/60 mt-1">
            Đăng nhập để nhận ưu đãi và trải nghiệm mua sắm tốt nhất.
          </Text>
        </div>
      </div>
      <div>
        <LocalizedClientLink href="/account">
          <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all active:scale-[0.98]" data-testid="sign-in-button">
            Đăng nhập
          </button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
