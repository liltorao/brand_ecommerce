import { Metadata } from "next"

import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const title = "Bộ sưu tập | Puzzles"
  const description =
    "Khám phá các bộ sưu tập thời trang Puzzles — Thu Đông, Everyday Basics, Đường phố, Công sở."
  return {
    title,
    description,
    alternates: { canonical: `/${countryCode}/collections` },
    openGraph: { title, description, type: "website" },
  }
}

const thumbOf = (metadata: Record<string, unknown> | null): string | null => {
  const t = metadata?.thumbnail
  return typeof t === "string" && t.length > 0 ? t : null
}

const descOf = (metadata: Record<string, unknown> | null): string | null => {
  const d = metadata?.description
  return typeof d === "string" && d.length > 0 ? d : null
}

export default async function CollectionsIndexPage() {
  const { collections } = await listCollections()

  return (
    <div className="content-container py-8 small:py-12">
      <div className="mb-8 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          Puzzles
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink small:text-4xl">
          Bộ sưu tập
        </h1>
        <p className="mt-3 text-sm text-muted">
          Chọn bộ sưu tập phù hợp với phong cách của bạn — từ tủ đồ cơ bản tới
          thiết kế theo mùa.
        </p>
      </div>

      {!collections?.length ? (
        <p className="text-sm text-muted">Chưa có bộ sưu tập nào.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 small:grid-cols-2 large:grid-cols-3">
          {collections.map((collection) => {
            const thumb = thumbOf(collection.metadata ?? null)
            const desc = descOf(collection.metadata ?? null)
            return (
              <LocalizedClientLink
                key={collection.id}
                href={`/collections/${collection.handle}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[14px] bg-ink p-6"
              >
                {thumb && (
                  <Image
                    src={thumb}
                    alt={collection.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                <div className="relative">
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                    {collection.title}
                  </h2>
                  {desc && (
                    <p className="mt-2 max-w-xs text-sm text-white/80">{desc}</p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-all group-hover:gap-3">
                    Xem bộ sưu tập →
                  </span>
                </div>
              </LocalizedClientLink>
            )
          })}
        </div>
      )}
    </div>
  )
}
