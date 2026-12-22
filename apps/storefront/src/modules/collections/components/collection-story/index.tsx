import Image from "next/image"

// Split editorial block under a collection's products: photo on one side, a
// short story about the collection on the other. Text-only when no photo is
// set.
const CollectionStory = ({
  story,
}: {
  story: { title: string; body: string; image: string | null }
}) => (
  <section className="mt-14 grid grid-cols-1 bg-surface small:mt-20 small:grid-cols-2">
    {story.image && (
      <div className="relative aspect-[4/5] small:aspect-auto small:min-h-[520px]">
        <Image
          src={story.image}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>
    )}
    <div
      className={`flex flex-col justify-center px-6 py-12 small:px-16 ${
        story.image ? "" : "small:col-span-2 small:items-center small:text-center"
      }`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted">
        Câu chuyện bộ sưu tập
      </p>
      <h2 className="mt-3 font-display text-3xl font-normal leading-tight text-ink small:text-4xl">
        {story.title}
      </h2>
      <p className="mt-4 max-w-md whitespace-pre-line text-sm leading-relaxed text-muted">
        {story.body}
      </p>
    </div>
  </section>
)

export default CollectionStory
