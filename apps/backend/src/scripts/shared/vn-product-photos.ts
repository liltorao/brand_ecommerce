// Self-hosted product photos live in the storefront
// (apps/storefront/public/products/<handle>-<n>.jpg) and are stored on the
// product as storefront-relative paths, like collection and category covers.
// The admin resolves relative paths against the backend origin, so these do
// not render as thumbnails there.
export const PHOTOS_PER_PRODUCT = 3;

export const productPhotos = (handle: string) =>
  Array.from(
    { length: PHOTOS_PER_PRODUCT },
    (_, i) => `/products/${handle}-${i + 1}.jpg`
  );
