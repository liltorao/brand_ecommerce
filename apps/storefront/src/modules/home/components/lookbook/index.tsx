import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Full-bleed lookbook / editorial banner (design_handoff screen 01): "Về
// Puzzles" storytelling + CTA. Uses a royalty-free lifestyle shot (public/hero/,
// see CREDITS.txt) as an atmospheric backdrop under a heavy scrim since this
// section is text-primary rather than hero-primary.
const Lookbook = () => {
  return (
    <section className="content-container pb-8 small:pb-12">
      <div className="relative w-full aspect-[4/5] small:aspect-[21/9] overflow-hidden rounded-[12px] bg-ink">
        <Image
          src="/hero/hero-collection.jpg"
          alt="Câu chuyện thương hiệu Puzzles"
          fill
          sizes="100vw"
          quality={70}
          className="object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-ink/50" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 py-10 small:py-0">
          <p className="text-[11px] small:text-xs font-bold uppercase tracking-[0.25em] text-white/85">
            Về Puzzles
          </p>
          <h2 className="mt-3 font-display text-2xl small:text-4xl font-extrabold tracking-tight text-white max-w-xl">
            Thời trang tối giản cho nhịp sống hằng ngày
          </h2>
          <p className="mt-3 text-sm text-white/85 max-w-md">
            Chất liệu bền, phom dáng chuẩn — mỗi thiết kế của Puzzles đồng
            hành cùng bạn trong mọi khoảnh khắc.
          </p>
          <LocalizedClientLink
            href={ROUTES.about}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white text-ink px-7 h-12 text-sm font-semibold uppercase tracking-wide hover:bg-white/90 transition-colors"
          >
            Khám phá câu chuyện →
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

export default Lookbook
