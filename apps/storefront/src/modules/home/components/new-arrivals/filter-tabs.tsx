"use client"

import { ReactNode, useState } from "react"

type Panel = {
  key: string
  label: string
  content: ReactNode
}

// Client tab switcher for the "SẢN PHẨM MỚI" grid. Each panel's product grid
// is rendered server-side (see ../index.tsx) and passed in as `content` —
// this component only toggles which pre-rendered panel is visible.
const FilterTabs = ({ panels }: { panels: Panel[] }) => {
  const [active, setActive] = useState(panels[0]?.key)

  const activePanel = panels.find((p) => p.key === active) ?? panels[0]

  return (
    <div>
      <div
        role="tablist"
        aria-label="Lọc sản phẩm mới"
        className="flex items-center justify-center gap-6 mb-6"
      >
        {panels.map((panel) => (
          <button
            key={panel.key}
            type="button"
            role="tab"
            aria-selected={panel.key === active}
            onClick={() => setActive(panel.key)}
            className={
              panel.key === active
                ? "text-sm font-bold text-ink border-b-2 border-ink pb-1 transition-colors"
                : "text-sm text-muted hover:text-ink pb-1 border-b-2 border-transparent transition-colors"
            }
          >
            {panel.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">{activePanel?.content}</div>
    </div>
  )
}

export default FilterTabs
