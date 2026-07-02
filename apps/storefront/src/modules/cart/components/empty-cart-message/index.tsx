import { Heading, Text } from "@modules/common/components/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div className="py-24 px-6 flex flex-col justify-center items-center text-center bg-white rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]" data-testid="empty-cart-message">
      <div className="w-32 h-32 mb-8 relative">
        <div className="absolute inset-0 bg-blue-100 rounded-full opacity-50 blur-2xl animate-pulse"></div>
        <div className="relative bg-slate-50 w-full h-full rounded-full flex items-center justify-center border border-slate-100 shadow-inner">
          <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
      </div>
      
      <Heading
        level="h1"
        className="text-2xl font-bold text-slate-900 tracking-tight"
      >
        Giỏ hàng của bạn đang trống
      </Heading>
      
      <Text className="text-slate-500 font-medium mt-3 mb-8 max-w-md">
        Có vẻ như bạn chưa chọn sản phẩm nào. Hãy khám phá các bộ sưu tập tuyệt vời của chúng tôi và chọn cho mình những món đồ ưng ý nhé!
      </Text>
      
      <div>
        <LocalizedClientLink href="/store">
          <button className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5 active:translate-y-0">
            Khám phá sản phẩm
          </button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default EmptyCartMessage
