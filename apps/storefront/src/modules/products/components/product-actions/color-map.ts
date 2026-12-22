// Maps common color option values (English + Vietnamese) to a swatch hex so
// the "Color" option can render as a visual dot instead of a text pill. Falls
// back to `null` for unknown names — callers render a neutral placeholder
// swatch in that case rather than guessing a color.
const COLOR_HEX_MAP: Record<string, string> = {
  black: "#141414",
  đen: "#141414",
  white: "#ffffff",
  trắng: "#ffffff",
  grey: "#8a8578",
  gray: "#8a8578",
  xám: "#8a8578",
  navy: "#1f2937",
  "navy blue": "#1f2937",
  blue: "#3b5b8c",
  xanh: "#3b5b8c",
  "xanh dương": "#3b5b8c",
  "xanh navy": "#1f2937",
  "xanh lá": "#3b6b4a",
  "xanh rêu": "#4a5a3c",
  green: "#3b6b4a",
  red: "#b23a2e",
  đỏ: "#b23a2e",
  "đỏ đô": "#6e1f2b",
  beige: "#d8cbb0",
  be: "#d8cbb0",
  cream: "#f2e9d8",
  kem: "#f2e9d8",
  brown: "#7a5b3a",
  nâu: "#7a5b3a",
  khaki: "#a89968",
  pink: "#e2b4bb",
  hồng: "#e2b4bb",
  yellow: "#e8c65a",
  vàng: "#e8c65a",
  orange: "#d97a3f",
  cam: "#d97a3f",
  purple: "#7a5b8c",
  tím: "#7a5b8c",
}

export const colorSwatchHex = (value: string): string | null => {
  return COLOR_HEX_MAP[value.trim().toLowerCase()] ?? null
}
