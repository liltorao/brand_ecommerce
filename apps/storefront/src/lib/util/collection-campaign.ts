// Campaign content of a collection. Medusa collections have no fields beyond
// title and handle, so everything shown on the storefront lives in the
// collection's metadata (flat string keys, so the admin's own metadata editor
// can read them too). An operator edits it in admin → "Tuỳ chỉnh ảnh" → Bộ sưu
// tập. Every key is optional:
//
//   thumbnail     portrait cover used on tiles (home, /collections, menus)
//   description   one line shown on tiles
//   eyebrow       small label above the title on the collection page
//   hero_image    wide photo; setting it turns on the campaign-style page
//   hero_video    optional muted loop played over the hero photo
//   intro         lead paragraph under the title
//   story_title / story_body / story_image   split block under the products
//   season_start / season_end   YYYY-MM-DD, inclusive; while today is inside
//                 the range the collection is highlighted as in season
export type CollectionCampaign = {
  thumbnail: string | null
  description: string | null
  eyebrow: string | null
  heroImage: string | null
  heroVideo: string | null
  intro: string | null
  story: { title: string; body: string; image: string | null } | null
  seasonStart: string | null
  seasonEnd: string | null
  inSeason: boolean
}

type Metadata = Record<string, unknown> | null | undefined

const text = (metadata: Metadata, key: string): string | null => {
  const value = metadata?.[key]
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null
}

const day = (metadata: Metadata, key: string): string | null => {
  const value = text(metadata, key)
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

// Today's date in Vietnam as YYYY-MM-DD (the store sells in one time zone).
const todayInVietnam = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date()
  )

export const readCampaign = (metadata: Metadata): CollectionCampaign => {
  const seasonStart = day(metadata, "season_start")
  const seasonEnd = day(metadata, "season_end")
  const today = todayInVietnam()
  // A season needs at least one bound; plain string comparison works on
  // YYYY-MM-DD.
  const inSeason =
    Boolean(seasonStart || seasonEnd) &&
    (!seasonStart || seasonStart <= today) &&
    (!seasonEnd || today <= seasonEnd)

  const storyTitle = text(metadata, "story_title")
  const storyBody = text(metadata, "story_body")

  return {
    thumbnail: text(metadata, "thumbnail"),
    description: text(metadata, "description"),
    eyebrow: text(metadata, "eyebrow"),
    heroImage: text(metadata, "hero_image"),
    heroVideo: text(metadata, "hero_video"),
    intro: text(metadata, "intro"),
    story:
      storyTitle && storyBody
        ? {
            title: storyTitle,
            body: storyBody,
            image: text(metadata, "story_image"),
          }
        : null,
    seasonStart,
    seasonEnd,
    inSeason,
  }
}

// "01.12 – 26.12.2026"; the first year is written only when it differs.
export const formatSeason = (
  start: string | null,
  end: string | null
): string | null => {
  const dmy = (value: string, withYear: boolean) => {
    const [y, m, d] = value.split("-")
    return withYear ? `${d}.${m}.${y}` : `${d}.${m}`
  }
  if (start && end) {
    const sameYear = start.slice(0, 4) === end.slice(0, 4)
    return `${dmy(start, !sameYear)} – ${dmy(end, true)}`
  }
  if (start) {
    return `Từ ${dmy(start, true)}`
  }
  if (end) {
    return `Đến ${dmy(end, true)}`
  }
  return null
}
