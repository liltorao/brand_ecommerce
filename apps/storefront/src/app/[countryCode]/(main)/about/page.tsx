import { Metadata } from "next"

import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Props = {
  params: Promise<{ countryCode: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode } = await props.params

  return {
    title: "Về Routine | Routine",
    description:
      "Routine — thương hiệu thời trang tối giản hiện đại cho người Việt. Câu chuyện, giá trị và cam kết của chúng tôi.",
    alternates: { canonical: `/${countryCode}/about` },
  }
}

// Cột giá trị thương hiệu — nội dung tĩnh, dựng theo design tokens Routine.
const PILLARS = [
  {
    title: "Chất liệu bền vững",
    body: "Cotton, nỉ bông và vải kỹ thuật được tuyển chọn kỹ — thoáng, giữ form và bền qua nhiều lần giặt.",
  },
  {
    title: "Thiết kế tối giản",
    body: "Phom dáng gọn gàng, bảng màu trung tính, dễ phối. Ít chi tiết thừa, tôn vẻ ngoài mỗi ngày.",
  },
  {
    title: "Giá minh bạch",
    body: "Bán trực tiếp không qua trung gian, giữ mức giá hợp lý cho chất lượng bạn thực sự nhận được.",
  },
  {
    title: "Dịch vụ tận tâm",
    body: "Freeship đơn từ 500K, đổi trả trong 30 ngày và đội ngũ tư vấn size sẵn sàng hỗ trợ.",
  },
]

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-paper-warm">
        <div className="content-container flex flex-col items-center gap-5 py-16 text-center small:py-24">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Về chúng tôi
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink small:text-5xl">
            Routine
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted small:text-base">
            Routine là thương hiệu thời trang tối giản hiện đại dành cho người
            Việt — nơi những món đồ cơ bản được làm chỉn chu để bạn mặc mỗi ngày,
            tự tin trong mọi hoàn cảnh.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="content-container grid gap-10 py-14 small:grid-cols-2 small:py-20">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold text-ink">
            Câu chuyện của chúng tôi
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Chúng tôi bắt đầu từ một câu hỏi đơn giản: vì sao khó tìm được những
            món đồ cơ bản vừa vặn, chất lượng tốt với mức giá hợp lý? Routine ra
            đời để trả lời câu hỏi đó — tập trung vào áo thun, hoodie và sơ mi
            được chăm chút từ chất liệu đến đường may.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Mỗi sản phẩm là một phần trong “routine” — thói quen mặc đẹp mỗi
            ngày mà không cần cố gắng. Ít hơn nhưng tốt hơn, đó là cách chúng tôi
            làm thời trang.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 self-center">
          {[
            { k: "30 ngày", v: "Đổi trả miễn phí" },
            { k: "500K", v: "Freeship toàn quốc" },
            { k: "100%", v: "Chất liệu tuyển chọn" },
          ].map((s) => (
            <div
              key={s.v}
              className="flex flex-col items-center gap-1 rounded-[12px] bg-surface px-3 py-6 text-center"
            >
              <span className="font-display text-xl font-bold text-ink small:text-2xl">
                {s.k}
              </span>
              <span className="text-[11px] leading-tight text-muted">
                {s.v}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t border-line bg-paper">
        <div className="content-container py-14 small:py-20">
          <h2 className="mb-8 text-center font-display text-2xl font-bold text-ink">
            Giá trị cốt lõi
          </h2>
          <div className="grid gap-6 small:grid-cols-2 large:grid-cols-4">
            {PILLARS.map((p, i) => (
              <div key={p.title} className="flex flex-col gap-3">
                <span className="font-display text-3xl font-bold text-accent">
                  0{i + 1}
                </span>
                <h3 className="text-sm font-bold text-ink">{p.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink">
        <div className="content-container flex flex-col items-center gap-5 py-14 text-center small:py-20">
          <h2 className="font-display text-2xl font-bold text-white small:text-3xl">
            Bắt đầu routine của bạn
          </h2>
          <p className="max-w-md text-sm text-white/70">
            Khám phá bộ sưu tập áo thun, hoodie và sơ mi được yêu thích nhất.
          </p>
          <LocalizedClientLink
            href={ROUTES.store}
            className="mt-1 inline-flex h-[46px] items-center rounded-[12px] bg-white px-8 text-xs font-semibold uppercase tracking-wide text-ink transition-opacity hover:opacity-90"
          >
            Khám phá sản phẩm
          </LocalizedClientLink>
        </div>
      </section>
    </div>
  )
}
