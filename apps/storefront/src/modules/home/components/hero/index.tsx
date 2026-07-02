import { Button, Heading } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => {
  return (
    <div className="relative min-h-[85vh] w-full overflow-hidden bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center border-b border-ui-border-base">
      {/* Soft background glow orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-500/10 blur-[120px] pointer-events-none" />

      <div className="content-container py-16 grid grid-cols-1 large:grid-cols-12 gap-12 items-center relative z-10">
        {/* Left Column: Text Content */}
        <div className="large:col-span-7 flex flex-col justify-center items-start text-left gap-6 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-xs font-semibold tracking-wider text-blue-400 uppercase">
            🚀 Đại Siêu Thị Thế Hệ Mới
          </span>
          
          <h1 className="text-4xl small:text-6xl font-extrabold tracking-tight leading-tight">
            Trải Nghiệm Mua Sắm{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
              Đột Phá
            </span>
          </h1>

          <p className="text-base-regular text-slate-300 max-w-xl">
            Khám phá hàng ngàn sản phẩm công nghệ cao cấp, đồ gia dụng thông minh và thời trang thời thượng. Trải nghiệm mua sắm nhanh, thanh toán an toàn và miễn phí vận chuyển toàn quốc.
          </p>

          <div className="flex flex-wrap gap-4 mt-2">
            <LocalizedClientLink href="/store">
              <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-[0.98] transition-all duration-200">
                Mua Sắm Ngay
              </button>
            </LocalizedClientLink>
            <LocalizedClientLink href="/store">
              <button className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-2xl border border-white/10 hover:border-white/20 backdrop-blur-sm active:scale-[0.98] transition-all duration-200">
                Khám Phá Danh Mục
              </button>
            </LocalizedClientLink>
          </div>
        </div>

        {/* Right Column: Visual Showcase */}
        <div className="large:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-[480px] aspect-square rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-slate-900/50 backdrop-blur-md group hover:border-white/20 transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60 z-10" />
            <Image
              src="/hero-banner.png"
              alt="E-commerce Marketplace Showcase"
              fill
              priority
              className="object-cover group-hover:scale-105 transition-all duration-700 ease-out"
            />
            {/* Visual Glassmorphic Info Card overlay */}
            <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md z-20 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Ưu đãi tuần này</p>
                <p className="text-base font-bold text-white">Giảm giá lên đến 50%</p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-orange-500 text-white text-xs font-bold shadow-md shadow-orange-500/20">
                Hot Deal
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Hero
