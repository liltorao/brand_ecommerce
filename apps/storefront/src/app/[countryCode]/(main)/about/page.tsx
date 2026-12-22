import { FREE_SHIPPING_LABEL } from "@lib/util/free-shipping"
import { Metadata } from "next"

import { ROUTES } from "@lib/routes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Props = {
  params: Promise<{ countryCode: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode } = await props.params

  return {
    title: "Về Puzzles | Puzzles",
    description:
      "Puzzles — thương hiệu thời trang lấy cảm hứng từ quán bar huyền thoại trong sitcom. Mỗi món đồ là một mảnh ghép để bạn tự lắp nên phong cách của riêng mình.",
    alternates: { canonical: `/${countryCode}/about` },
  }
}

// Cột giá trị thương hiệu — nội dung tĩnh, dựng theo design tokens Puzzles.
const PILLARS = [
  {
    title: "Mảnh ghép linh hoạt",
    body: "Mỗi thiết kế phối được với phần còn lại trong tủ đồ. Bảng màu trung tính, phom gọn — ghép kiểu nào cũng ăn nhập.",
  },
  {
    title: "Chất liệu bền vững",
    body: "Cotton, nỉ bông và vải kỹ thuật được tuyển chọn kỹ — thoáng, giữ form và bền qua nhiều lần giặt.",
  },
  {
    title: "Giá minh bạch",
    body: "Bán trực tiếp không qua trung gian, giữ mức giá hợp lý cho chất lượng bạn thực sự nhận được.",
  },
  {
    title: "Câu chuyện của bạn",
    body: "Không có luật mặc cố định. Chúng tôi làm nền, bạn viết nên phong cách — mỗi người một lời giải.",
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
          <h1 className="font-display text-3xl font-normal uppercase tracking-tight text-ink small:text-5xl">
            Puzzles
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted small:text-base">
            Puzzles lấy cảm hứng từ một quán bar huyền thoại trong sitcom — nơi
            một nhóm bạn biến những buổi tối bình thường thành câu chuyện đáng
            nhớ. Chúng tôi mang tinh thần ấy vào tủ đồ: mỗi món là một mảnh ghép
            để bạn tự lắp nên phong cách của riêng mình.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="content-container grid gap-10 py-14 small:grid-cols-2 small:py-20">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-normal text-ink">
            Câu chuyện của chúng tôi
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Trong một bộ sitcom được nhiều người yêu thích, có một quán bar tên
            là Puzzles. Điều buồn cười là: chẳng ai giải thích nổi vì sao nó lại
            mang cái tên đó. Và đó mới chính là điều hay. Cái tên là một câu đố —
            một lời mời để mỗi người tự tìm câu trả lời cho riêng mình.
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Chúng tôi mê ý tưởng đó. Với chúng tôi, thời trang cũng là một trò
            ghép hình: những mảnh cơ bản — áo thun, hoodie, sơ mi — không có một
            cách mặc “đúng” duy nhất. Bạn xếp chúng lại theo cách của bạn, và lời
            giải của mỗi người luôn khác nhau.
          </p>
          <p className="text-sm font-medium leading-relaxed text-ink">
            Vì sao lại là Puzzles? Đó chính là câu đố — và câu trả lời nằm ở cách
            bạn mặc.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 self-center">
          {[
            { k: "30 ngày", v: "Đổi trả miễn phí" },
            { k: FREE_SHIPPING_LABEL, v: "Freeship toàn quốc" },
            { k: "100%", v: "Chất liệu tuyển chọn" },
          ].map((s) => (
            <div
              key={s.v}
              className="flex flex-col items-center gap-1 rounded-none bg-surface px-3 py-6 text-center"
            >
              <span className="font-display text-xl font-normal text-ink small:text-2xl">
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
          <h2 className="mb-8 text-center font-display text-2xl font-normal text-ink">
            Giá trị cốt lõi
          </h2>
          <div className="grid gap-6 small:grid-cols-2 large:grid-cols-4">
            {PILLARS.map((p, i) => (
              <div key={p.title} className="flex flex-col gap-3">
                <span className="font-display text-3xl font-normal text-accent">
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
          <h2 className="font-display text-2xl font-normal text-white small:text-3xl">
            Ghép nên phong cách của bạn
          </h2>
          <p className="max-w-md text-sm text-white/70">
            Khám phá những mảnh ghép cơ bản — áo thun, hoodie và sơ mi — và tự
            tìm lời giải cho riêng mình.
          </p>
          <LocalizedClientLink
            href={ROUTES.store}
            className="mt-1 inline-flex h-[46px] items-center rounded-none bg-white px-8 text-xs font-semibold uppercase tracking-wide text-ink transition-opacity hover:opacity-90"
          >
            Khám phá sản phẩm
          </LocalizedClientLink>
        </div>
      </section>
    </div>
  )
}
