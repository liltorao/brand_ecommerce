import { ExecArgs } from "@medusajs/framework/types";
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows";

// Points the VN fashion products at their self-hosted photos
// (apps/storefront/public/products/<handle>-<n>.jpg) and makes the first one
// the thumbnail. For databases seeded before the photos existed; a fresh
// seed-fashion-vn.ts run already uses the same paths. Idempotent.
//   npx medusa exec ./src/scripts/set-product-images-vn.ts
const PHOTOS_PER_PRODUCT = 3;
const HANDLES = [
  "ao-thun-cotton-basic-nam",
  "ao-thun-oversize-nu",
  "ao-polo-cotton-cao-cap",
  "hoodie-ni-bong-unisex",
  "hoodie-zip-basic",
  "hoodie-croptop-nu",
  "so-mi-oxford-dai-tay-nam",
  "so-mi-lua-nu",
];

const photos = (handle: string) =>
  Array.from(
    { length: PHOTOS_PER_PRODUCT },
    (_, i) => `/products/${handle}-${i + 1}.jpg`
  );

export default async function setProductImagesVn({ container }: ExecArgs) {
  const query = container.resolve("query");
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "thumbnail"],
    filters: { handle: HANDLES },
  });

  const updates = products
    .filter((p) => p.thumbnail !== photos(p.handle)[0])
    .map((p) => {
      const urls = photos(p.handle);
      return {
        id: p.id,
        thumbnail: urls[0],
        images: urls.map((url) => ({ url })),
      };
    });

  if (!updates.length) {
    console.log("[set-product-images-vn] Nothing to update.");
    return;
  }

  await updateProductsWorkflow(container).run({
    input: { products: updates },
  });
  console.log(
    `[set-product-images-vn] Updated photos for ${updates.length} product(s).`
  );
}
