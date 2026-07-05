// Normalises the URL returned by Medusa's File upload for use in the admin UI.
//
// The local file provider can return a URL on the wrong port (its default
// backend_url is :9000 while this server runs on :9001). For those localhost
// URLs we rewrite to the admin origin so the preview + stored URL stay
// reachable. Absolute URLs on another host (S3 / Cloudflare R2 / any CDN) are
// already correct and returned unchanged — this is what makes switching the
// file provider to object storage a config-only change.
export function normalizeUploadUrl(raw: string): string {
  const parsed = new URL(raw, window.location.origin);
  const isLocal =
    parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  return isLocal
    ? `${window.location.origin}${parsed.pathname}${parsed.search}`
    : parsed.href;
}
