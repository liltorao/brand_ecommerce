import { getStorefrontContent } from "@lib/data/store-content"

// Store promises as a full-bleed ruled grid: each cell is separated by an ink
// hairline, with a serif title and one line of copy. The four promises are
// edited in admin → "Nội dung cửa hàng". Server component.
const UspStrip = async () => {
  const { usp_items } = await getStorefrontContent()

  return (
    // Last block on the home page: the negative margin cancels the footer's
    // top margin so the ruled grid sits directly on the black footer.
    <section className="-mb-16 border-t border-ink small:-mb-24">
      {/* gap-px over an ink background draws the hairlines between cells at
          every breakpoint without per-cell border bookkeeping. */}
      <div className="grid grid-cols-2 gap-px bg-ink large:grid-cols-4">
        {usp_items.map((usp) => (
          <div key={usp.title} className="bg-paper px-6 py-8 small:px-10 small:py-10">
            <h3 className="font-display text-lg uppercase leading-snug text-ink small:text-xl">
              {usp.title}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{usp.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default UspStrip
