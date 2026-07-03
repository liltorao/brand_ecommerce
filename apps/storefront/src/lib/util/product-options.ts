// Single source of truth for how a Medusa product option maps to "Size" /
// "Color", across the VN and English seed data. The data layer (facet
// building in lib/data/products.ts) and the PDP option UI both key off these,
// so they must agree — previously each kept its own drifting copy.
export const SIZE_OPTION_TITLES = [
  "size",
  "kích cỡ",
  "kich co",
  "kích thước",
]

export const COLOR_OPTION_TITLES = [
  "color",
  "colour",
  "màu",
  "mau",
  "màu sắc",
]

// Case/whitespace-insensitive membership test for an option title.
export const matchesOptionTitle = (
  title: string | null | undefined,
  candidates: string[]
): boolean => !!title && candidates.includes(title.trim().toLowerCase())

export const isSizeOption = (title: string | null | undefined): boolean =>
  matchesOptionTitle(title, SIZE_OPTION_TITLES)

export const isColorOption = (title: string | null | undefined): boolean =>
  matchesOptionTitle(title, COLOR_OPTION_TITLES)
