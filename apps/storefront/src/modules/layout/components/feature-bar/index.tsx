// Trust/feature strip (O Lingerie "Free Returns · Express Delivery · Secure
// Payment · Personal Concierge"), adapted to VN. Static server component.
const FEATURES = [
  { title: "Đổi trả miễn phí", desc: "Trong 30 ngày" },
  { title: "Giao nhanh toàn quốc", desc: "2–4 ngày làm việc" },
  { title: "Thanh toán an toàn", desc: "COD & chuyển khoản" },
  { title: "Tư vấn tận tâm", desc: "Hỗ trợ mọi lúc" },
]

const FeatureBar = () => {
  return (
    <section className="border-y border-ink-line bg-paper">
      <div className="content-container grid grid-cols-2 large:grid-cols-4 divide-x divide-ink-line">
        {FEATURES.map((f) => (
          <div key={f.title} className="px-4 py-6 text-center">
            <p className="text-sm font-semibold text-ink tracking-tight">
              {f.title}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default FeatureBar
