"use client"

import { HttpTypes } from "@medusajs/types"
import Modal from "@modules/common/components/modal"
import useToggleState from "@lib/hooks/use-toggle-state"
import { getSizeChart, HOW_TO_MEASURE } from "./data"

type SizeGuideProps = {
  product: HttpTypes.StoreProduct
}

// "Bảng size" trigger + modal (design_handoff wireframe screen 03): a
// measurement table plus a short how-to-measure guide. Static reference data
// per garment type — see ./data.ts for the source + accuracy caveat.
const SizeGuide = ({ product }: SizeGuideProps) => {
  const { state, open, close } = useToggleState()
  const chart = getSizeChart(product)

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="text-xs font-semibold text-accent hover:opacity-70 transition-opacity underline underline-offset-2"
      >
        Hướng dẫn chọn size
      </button>

      <Modal isOpen={state} close={close} size="medium" data-testid="size-guide-modal">
        <Modal.Title>Bảng size — {chart.label}</Modal.Title>
        <Modal.Body>
          <div className="flex flex-col gap-6 w-full text-left">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-line-strong text-xs uppercase tracking-wide text-muted">
                    <th className="py-2 pr-4 text-left font-semibold">
                      Size
                    </th>
                    <th className="py-2 pr-4 text-left font-semibold">
                      Ngực (cm)
                    </th>
                    <th className="py-2 pr-4 text-left font-semibold">
                      Dài áo (cm)
                    </th>
                    <th className="py-2 text-left font-semibold">
                      Vai (cm)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row) => (
                    <tr key={row.size} className="border-b border-line">
                      <td className="py-2 pr-4 font-semibold text-ink">
                        {row.size}
                      </td>
                      <td className="py-2 pr-4 text-ink">{row.chest}</td>
                      <td className="py-2 pr-4 text-ink">{row.length}</td>
                      <td className="py-2 text-ink">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs text-muted mt-2">
                Số đo mang tính tham khảo, có thể chênh lệch 1–2cm tùy sản
                phẩm.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-ink mb-3">
                Cách đo
              </h4>
              <ul className="flex flex-col gap-3">
                {HOW_TO_MEASURE.map((step) => (
                  <li key={step.title} className="flex gap-3 text-sm">
                    <span className="text-accent font-semibold shrink-0">
                      •
                    </span>
                    <span>
                      <span className="font-semibold text-ink">
                        {step.title}:{" "}
                      </span>
                      <span className="text-muted">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default SizeGuide
