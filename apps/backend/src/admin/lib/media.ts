import { sdk } from "./sdk";

// Reads a cover image stored in `metadata.thumbnail` (categories and
// collections have no native image field).
export const thumbOf = (
  metadata: Record<string, unknown> | null | undefined
): string =>
  typeof metadata?.thumbnail === "string" ? metadata.thumbnail : "";

// Uploads one file (image or video) through Medusa's File module and
// returns its URL.
//
// The local file provider may return a URL on the wrong origin/port (its
// default backend_url is :9000 while this server runs on :9001). The admin is
// served from the backend origin, so the URL is normalised to that origin —
// this keeps both the preview and the stored URL reachable in every
// environment. Throws when the upload returns no URL.
export const uploadAdminFile = async (file: File): Promise<string> => {
  const res = await sdk.admin.upload.create({ files: [file] });
  const raw = res.files?.[0]?.url;
  if (!raw) {
    throw new Error("Upload không trả về URL");
  }
  const parsed = new URL(raw, window.location.origin);
  return `${window.location.origin}${parsed.pathname}${parsed.search}`;
};

// Same upload, named for the call sites that handle images.
export const uploadAdminImage = uploadAdminFile;
