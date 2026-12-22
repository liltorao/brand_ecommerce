import { getStorefrontContent } from "@lib/data/store-content"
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

// Copy comes from admin → "Nội dung cửa hàng" (about section).
export default async function AboutPage() {
  const { about } = await getStorefrontContent()

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-paper-warm">
        <div className="content-container flex flex-col items-center gap-5 py-16 text-center small:py-24">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {about.hero_eyebrow}
          </span>
          <h1 className="font-display text-3xl font-normal uppercase tracking-tight text-ink small:text-5xl">
            {about.hero_title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted small:text-base">
            {about.hero_body}
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="content-container grid gap-10 py-14 small:grid-cols-2 small:py-20">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-normal text-ink">
            {about.story_title}
          </h2>
          {/* The last paragraph is set as the closing line. */}
          {about.story_paragraphs.map((paragraph, i) => (
            <p
              key={i}
              className={
                i === about.story_paragraphs.length - 1 &&
                about.story_paragraphs.length > 1
                  ? "text-sm font-medium leading-relaxed text-ink"
                  : "text-sm leading-relaxed text-muted"
              }
            >
              {paragraph}
            </p>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4 self-center">
          {about.stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center gap-1 rounded-none bg-surface px-3 py-6 text-center"
            >
              <span className="font-display text-xl font-normal text-ink small:text-2xl">
                {s.value}
              </span>
              <span className="text-[11px] leading-tight text-muted">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t border-line bg-paper">
        <div className="content-container py-14 small:py-20">
          <h2 className="mb-8 text-center font-display text-2xl font-normal text-ink">
            {about.pillars_title}
          </h2>
          <div className="grid gap-6 small:grid-cols-2 large:grid-cols-4">
            {about.pillars.map((p, i) => (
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
            {about.cta_title}
          </h2>
          <p className="max-w-md text-sm text-white/70">
            {about.cta_body}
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
