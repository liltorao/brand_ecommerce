// 4-USP strip (design_handoff screen 01): circle icon + 2-line label. Static
// server component — icons are inline SVG (kept simple per handoff, no icon
// library dependency added).
const USPS = [
  {
    key: "shipping",
    title: "Freeship đơn từ 500K",
    desc: "Giao nhanh toàn quốc",
    icon: (
      <path
        d="M3 7h11v8H3zM14 10h4l3 3v2h-7zM6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    ),
  },
  {
    key: "returns",
    title: "Đổi trả trong 30 ngày",
    desc: "Miễn phí, không cần lý do",
    icon: (
      <path
        d="M4 12a8 8 0 1 1 2.34 5.66M4 12V6M4 12h6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    key: "payment",
    title: "Thanh toán an toàn",
    desc: "COD & chuyển khoản",
    icon: (
      <path
        d="M20 6.5 9.5 17 4 11.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    key: "quality",
    title: "Chất lượng đảm bảo",
    desc: "Kiểm định trước khi giao",
    icon: (
      <path
        d="m12 3 2.47 5.01 5.53.8-4 3.9.94 5.5L12 15.7l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    ),
  },
]

const UspStrip = () => {
  return (
    <section className="content-container pb-8 small:pb-12">
      <div className="grid grid-cols-2 large:grid-cols-4 gap-6 small:gap-4">
        {USPS.map((usp) => (
          <div
            key={usp.key}
            className="flex flex-col items-center gap-2 text-center"
          >
            <span className="flex items-center justify-center h-10 w-10 rounded-full border border-line text-ink">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                {usp.icon}
              </svg>
            </span>
            <p className="text-xs font-semibold text-ink">{usp.title}</p>
            <p className="text-xs text-muted">{usp.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default UspStrip
