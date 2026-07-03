// Shared URL search-param helpers for the PLP filter rail, toolbar, sort and
// pagination controls. Keeping this in one place (DRY) ensures every control
// resets pagination consistently and serializes multi-value filters (size,
// color) the same way — comma-joined single param, e.g. `?size=S,M`.
export type SearchParamUpdates = Record<
  string,
  string | string[] | number | undefined | null
>

export function buildSearchParams(
  current: URLSearchParams,
  updates: SearchParamUpdates
): string {
  const params = new URLSearchParams(current)

  for (const [key, value] of Object.entries(updates)) {
    const isEmptyArray = Array.isArray(value) && value.length === 0

    if (value === undefined || value === null || value === "" || isEmptyArray) {
      params.delete(key)
    } else if (Array.isArray(value)) {
      params.set(key, value.join(","))
    } else {
      params.set(key, String(value))
    }
  }

  // Any filter/sort change invalidates the current page unless the caller is
  // explicitly setting `page` (e.g. the pagination control itself).
  if (!("page" in updates)) {
    params.delete("page")
  }

  return params.toString()
}

export function parseListParam(value: string | null | undefined): string[] {
  if (!value) {
    return []
  }

  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
}

export function parseNumberParam(
  value: string | null | undefined
): number | undefined {
  if (!value) {
    return undefined
  }

  const parsed = Number(value)

  return Number.isFinite(parsed) ? parsed : undefined
}
