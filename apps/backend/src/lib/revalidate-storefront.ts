// Tells the storefront to drop its cached copy of some data right after an
// admin change, so shoppers see the edit immediately instead of waiting for
// the storefront's one-minute cache lifetime (which stays as the safety net
// whenever this call cannot be made).
//
// Needs two env vars, the second shared with the storefront:
//   STOREFRONT_URL     where the storefront runs (default http://localhost:8001)
//   REVALIDATE_SECRET  must equal the storefront's REVALIDATE_SECRET
export type StorefrontCacheTag =
  | "products"
  | "categories"
  | "collections"
  | "home-banners"
  | "reviews"
  | "store-content"
  | "social-posts";

type Logger = { warn: (message: string) => void };

let warnedMissingSecret = false;

// Never throws: a storefront that is down or misconfigured must not make an
// admin save fail.
export async function revalidateStorefront(
  tags: StorefrontCacheTag[],
  logger?: Logger
): Promise<void> {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    if (!warnedMissingSecret) {
      warnedMissingSecret = true;
      logger?.warn(
        "REVALIDATE_SECRET is not set: admin edits reach the storefront only after its cache expires (about a minute)."
      );
    }
    return;
  }

  const base = (process.env.STOREFRONT_URL || "http://localhost:8001").replace(
    /\/$/,
    ""
  );

  try {
    const res = await fetch(`${base}/api/revalidate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      logger?.warn(
        `Storefront cache refresh for [${tags.join(", ")}] was rejected (${res.status}).`
      );
    }
  } catch (e) {
    logger?.warn(
      `Storefront cache refresh for [${tags.join(", ")}] failed: ${
        e instanceof Error ? e.message : String(e)
      }`
    );
  }
}
