import { getStorefrontContent } from "@lib/data/store-content"
import BackgroundVideo from "@modules/common/components/background-video"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

// Brand-story block: a full-bleed 50/50 split — copy on a deeper bone panel,
// photograph on the other half (stacked on mobile, image first). Copy, link
// photo and the optional video over it are edited in admin → "Nội dung cửa hàng"; the bundled default
// photo is a royalty-free shot (public/hero/, see CREDITS.txt).
const Lookbook = async () => {
  const { story } = await getStorefrontContent()

  return (
    <section className="mt-10 grid grid-cols-1 small:mt-14 small:grid-cols-2">
      <div className="relative order-1 aspect-[4/3] bg-ink small:order-2 small:aspect-auto small:min-h-[560px]">
        <Image
          src={story.image_url}
          alt={story.title}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          quality={70}
          className="object-cover object-center"
        />
        {story.video_url && <BackgroundVideo src={story.video_url} />}
      </div>
      <div className="order-2 flex flex-col items-center justify-center bg-paper-deep px-8 py-16 text-center small:order-1 small:px-16">
        <p className="text-[12px] uppercase tracking-[0.3em] text-muted">
          {story.eyebrow}
        </p>
        <h2 className="mt-4 max-w-md font-display text-3xl uppercase leading-tight text-ink small:text-[40px]">
          {story.title}
        </h2>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
          {story.body}
        </p>
        <LocalizedClientLink href={story.link_url} className="btn-underline mt-8 text-ink">
          {story.cta_label}
        </LocalizedClientLink>
      </div>
    </section>
  )
}

export default Lookbook
