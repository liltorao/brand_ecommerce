import { ImageResponse } from "next/og"

// Dynamic Open Graph image for social shares. Renders the Puzzles wordmark +
// puzzle-piece mark on brand ink — replaces the old static Puzzles JPG so no
// stale branding leaks into link previews. Text is ASCII-only to stay glyph-safe
// under the default font.
export const alt = "Puzzles"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const PIECE =
  "M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V22c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V24H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "#141414",
          color: "#ffffff",
        }}
      >
        <svg width="140" height="140" viewBox="0 0 24 24" fill="#ffffff">
          <path d={PIECE} />
        </svg>
        <div
          style={{
            fontSize: 128,
            fontWeight: 800,
            letterSpacing: 10,
            marginTop: 28,
          }}
        >
          PUZZLES
        </div>
        <div
          style={{
            fontSize: 30,
            letterSpacing: 6,
            color: "#b3ac9f",
            marginTop: 10,
          }}
        >
          ASSEMBLE YOUR STYLE
        </div>
      </div>
    ),
    { ...size }
  )
}
