"use client"

import { useEffect, useRef, useState } from "react"

// Dual-thumb price slider — two overlapping <input type="range"> on one
// track (no extra slider dependency; matches wireframe's "KHOẢNG GIÁ" rail).
// Commits to the URL debounced so dragging doesn't spam router.push.
export default function PriceRange({
  min,
  max,
  selectedMin,
  selectedMax,
  onCommit,
  formatValue,
}: {
  min: number
  max: number
  selectedMin?: number
  selectedMax?: number
  onCommit: (min: number | undefined, max: number | undefined) => void
  formatValue: (value: number) => string
}) {
  const [localMin, setLocalMin] = useState(selectedMin ?? min)
  const [localMax, setLocalMax] = useState(selectedMax ?? max)
  // `window.setTimeout` (not the bare global) so TS resolves the DOM
  // `number` overload instead of Node's `Timeout` — this file only runs
  // in the browser ("use client").
  const commitTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    setLocalMin(selectedMin ?? min)
    setLocalMax(selectedMax ?? max)
    // Only re-sync when the URL-driven values or bounds actually change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMin, selectedMax, min, max])

  useEffect(() => {
    return () => window.clearTimeout(commitTimer.current)
  }, [])

  if (min >= max) {
    return null
  }

  const scheduleCommit = (nextMin: number, nextMax: number) => {
    window.clearTimeout(commitTimer.current)
    commitTimer.current = window.setTimeout(() => {
      onCommit(
        nextMin <= min ? undefined : nextMin,
        nextMax >= max ? undefined : nextMax
      )
    }, 400)
  }

  const handleMinChange = (value: number) => {
    const next = Math.min(value, localMax)
    setLocalMin(next)
    scheduleCommit(next, localMax)
  }

  const handleMaxChange = (value: number) => {
    const next = Math.max(value, localMin)
    setLocalMax(next)
    scheduleCommit(localMin, next)
  }

  const minPct = ((localMin - min) / (max - min)) * 100
  const maxPct = ((localMax - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2.5">
      <div className="relative h-4">
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full bg-surface" />
        <div
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-ink"
          style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={localMin}
          onChange={(e) => handleMinChange(Number(e.target.value))}
          aria-label="Giá tối thiểu"
          className="range-thumb pointer-events-none absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 appearance-none bg-transparent"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={localMax}
          onChange={(e) => handleMaxChange(Number(e.target.value))}
          aria-label="Giá tối đa"
          className="range-thumb pointer-events-none absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 appearance-none bg-transparent"
        />
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>{formatValue(localMin)}</span>
        <span>{formatValue(localMax)}</span>
      </div>
      {/* Scoped (styled-jsx) — the two-thumb range-slider trick needs
          pointer-events re-enabled on the thumb pseudo-element only, which
          Tailwind utilities can't target. Kept local to this component
          instead of touching the shared globals.css. */}
      <style jsx>{`
        input[type="range"].range-thumb {
          pointer-events: none;
        }
        input[type="range"].range-thumb::-webkit-slider-thumb {
          pointer-events: auto;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #141414;
          cursor: pointer;
          margin-top: 0;
        }
        input[type="range"].range-thumb::-moz-range-thumb {
          pointer-events: auto;
          width: 16px;
          height: 16px;
          border: none;
          border-radius: 9999px;
          background: #141414;
          cursor: pointer;
        }
        input[type="range"].range-thumb::-webkit-slider-runnable-track {
          background: transparent;
        }
        input[type="range"].range-thumb::-moz-range-track {
          background: transparent;
        }
      `}</style>
    </div>
  )
}
