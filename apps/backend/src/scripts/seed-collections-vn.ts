import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  createCollectionsWorkflow,
  updateCollectionsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows";

// Seed Vietnamese product collections ("Bộ sưu tập") + assign existing products
// and a cover image. Medusa collections have no native image field, so the cover
// lives in `metadata.thumbnail` (a self-hosted /hero/*.jpg path the storefront +
// admin widget read). A product belongs to a single collection, so each seed
// product is mapped to exactly one collection. Idempotent: existing collections
// (by handle) are skipped and product links are only (re)applied when missing.
// Run: npx medusa exec ./src/scripts/seed-collections-vn.ts

type SeedCollection = {
  title: string;
  handle: string;
  description: string;
  thumbnail: string;
  // Product handles that belong to this collection.
  productHandles: string[];
};

const COLLECTIONS: SeedCollection[] = [
  {
    title: "Thu Đông 2026",
    handle: "thu-dong-2026",
    description:
      "Giữ ấm mà vẫn chất — hoodie nỉ bông, áo khoác và layer cho mùa lạnh.",
    thumbnail: "/hero/cover-thu-dong.jpg",
    productHandles: ["hoodie-ni-bong-unisex", "hoodie-zip-basic"],
  },
  {
    title: "Everyday Basics",
    handle: "everyday-basics",
    description:
      "Tủ đồ nền tảng: áo thun cotton form chuẩn, mặc bền theo năm tháng.",
    thumbnail: "/hero/cover-basics.jpg",
    productHandles: ["ao-thun-cotton-basic-nam", "ao-thun-oversize-nu"],
  },
  {
    title: "Đường Phố",
    handle: "duong-pho",
    description: "Tinh thần streetwear năng động, cá tính cho ngày dạo phố.",
    thumbnail: "/hero/cover-street.jpg",
    productHandles: ["hoodie-croptop-nu"],
  },
  {
    title: "Công Sở",
    handle: "cong-so",
    description: "Thanh lịch, chỉn chu — sơ mi và polo cho môi trường công sở.",
    thumbnail: "/hero/cover-office.jpg",
    productHandles: [
      "ao-polo-cotton-cao-cap",
      "so-mi-oxford-dai-tay-nam",
      "so-mi-lua-nu",
    ],
  },
];

// Bundled covers that shipped with earlier versions of this seed and no longer
// exist in the storefront's public/hero folder.
const RETIRED_COVERS = [
  "/hero/hero-collection.jpg",
  "/hero/collection-basics.jpg",
  "/hero/collection-street.jpg",
  "/hero/banner-women.jpg",
];

export default async function seedCollectionsVn({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  logger.info("[seed-collections] Bắt đầu seed bộ sưu tập...");

  const { data: existing } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle", "metadata"],
  });
  const byHandle = new Map<string, string>(
    existing.map((c) => [c.handle, c.id])
  );

  // Move existing collections off the retired bundled covers. A cover the
  // operator set themselves (an upload, or any other path) is left alone.
  for (const c of COLLECTIONS) {
    const current = existing.find((e) => e.handle === c.handle);
    const cover = current?.metadata?.thumbnail;
    if (!current || typeof cover !== "string") continue;
    if (!RETIRED_COVERS.includes(cover)) continue;
    await updateCollectionsWorkflow(container).run({
      input: {
        selector: { id: current.id },
        update: { metadata: { ...current.metadata, thumbnail: c.thumbnail } },
      },
    });
    logger.info(`[seed-collections] Cập nhật ảnh bìa: ${c.title}`);
  }

  const toCreate = COLLECTIONS.filter((c) => !byHandle.has(c.handle));
  if (toCreate.length) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: toCreate.map((c) => ({
          title: c.title,
          handle: c.handle,
          metadata: { thumbnail: c.thumbnail, description: c.description },
        })),
      },
    });
    result.forEach((c) => byHandle.set(c.handle, c.id));
    logger.info(
      `[seed-collections] Đã tạo ${toCreate.length} bộ sưu tập: ${toCreate
        .map((c) => c.title)
        .join(", ")}`
    );
  } else {
    logger.info("[seed-collections] Bộ sưu tập đã tồn tại, bỏ qua tạo mới.");
  }

  // Assign products to their collection (idempotent: skip already-linked).
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "collection_id"],
  });
  const productByHandle = new Map(products.map((p) => [p.handle, p]));

  const updates: { id: string; collection_id: string }[] = [];
  for (const col of COLLECTIONS) {
    const collectionId = byHandle.get(col.handle);
    if (!collectionId) continue;
    for (const handle of col.productHandles) {
      const product = productByHandle.get(handle);
      if (product && product.collection_id !== collectionId) {
        updates.push({ id: product.id, collection_id: collectionId });
      }
    }
  }
  if (updates.length) {
    await updateProductsWorkflow(container).run({ input: { products: updates } });
    logger.info(
      `[seed-collections] Đã gán ${updates.length} sản phẩm vào bộ sưu tập.`
    );
  } else {
    logger.info("[seed-collections] Sản phẩm đã gán đúng bộ sưu tập.");
  }

  logger.info("[seed-collections] Hoàn tất seed bộ sưu tập.");
}
