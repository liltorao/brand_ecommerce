import { timingSafeEqual } from "crypto"
import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"

import { isSharedCacheTag, sharedCacheTag } from "@lib/util/shared-cache-tags"

// POST /api/revalidate — called by the backend right after an admin change so
// shoppers see it immediately. Body: { tags: SharedCacheTag[] }. Protected by
// a secret both apps hold (REVALIDATE_SECRET); only the known shared tags are
// accepted, so a caller cannot name arbitrary cache entries.
const secretMatches = (given: string | null) => {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || !given) return false
  const encoder = new TextEncoder()
  const a = encoder.encode(given)
  const b = encoder.encode(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const tags: unknown[] = Array.isArray(body?.tags) ? body.tags : []
  const accepted = tags.filter(isSharedCacheTag)

  if (!accepted.length) {
    return NextResponse.json({ message: "No known tags" }, { status: 400 })
  }

  accepted.forEach((tag) => revalidateTag(sharedCacheTag(tag)))

  return NextResponse.json({ revalidated: accepted })
}
