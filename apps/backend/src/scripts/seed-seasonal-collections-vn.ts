import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  updateCollectionsWorkflow,
} from "@medusajs/medusa/core-flows";
import { productPhotos } from "./shared/vn-product-photos";

// Sample seasonal collections ("Noel 2026", "Năm Mới 2027") with their own
// products, so the campaign-style collection page has real content to show.
//
// A Medusa product belongs to one collection, so the seasonal products are new
// ones rather than existing products moved out of the year-round collections.
// The campaign page content (hero, intro, story block, season dates) lives in
// the collection's metadata next to `thumbnail`; an operator edits it in admin
// → "Tuỳ chỉnh ảnh" → Bộ sưu tập.
//
// Idempotent: categories, collections and products that already exist (by
// name / handle) are left untouched, including anything an operator changed.
// The one backfill: a sample collection with no `hero_video` key gets its clip.
// Run: npx medusa exec ./src/scripts/seed-seasonal-collections-vn.ts

const SIZES = ["S", "M", "L", "XL"];

type SeasonalProduct = {
  title: string;
  handle: string;
  category: string;
  gender: "nam" | "nu" | "unisex";
  // One colour per product: the placeholder photos show a single colourway.
  color: string;
  description: string;
  vnd: number;
};

type SeasonalCollection = {
  title: string;
  handle: string;
  metadata: {
    thumbnail: string;
    description: string;
    eyebrow: string;
    hero_image: string;
    hero_video?: string;
    intro: string;
    story_title: string;
    story_body: string;
    story_image: string;
    // Inclusive, YYYY-MM-DD. While today falls inside the range the storefront
    // highlights the collection (home spotlight, "Đang diễn ra" badge).
    season_start: string;
    season_end: string;
  };
  products: SeasonalProduct[];
};

const COLLECTIONS: SeasonalCollection[] = [
  {
    title: "Noel 2026",
    handle: "noel-2026",
    metadata: {
      thumbnail: "/hero/cover-noel-2026.jpg",
      description: "Len ấm, dạ dày và những gam đỏ – xanh cho mùa Giáng sinh.",
      eyebrow: "Mùa lễ hội 2026",
      hero_image: "/hero/campaign-noel-2026.jpg",
      hero_video: "/video/campaign-noel-2026.mp4",
      intro:
        "Những món đồ ấm áp để mặc trong đêm Noel và để tặng người thân: áo len, cardigan và áo khoác dạ trong bảng màu của mùa lễ.",
      story_title: "Ấm từ chất liệu, vui từ màu sắc",
      story_body:
        "Bộ sưu tập Noel xoay quanh len và dạ — hai chất liệu giữ ấm tốt mà vẫn nhẹ. Gam đỏ, xanh rêu và kem dễ phối với nhau, nên một chiếc áo len có thể đi cùng cả áo khoác lẫn cardigan trong tủ đồ của bạn.",
      story_image: "/hero/story-noel-2026.jpg",
      season_start: "2026-12-01",
      season_end: "2026-12-26",
    },
    products: [
      {
        title: "Áo Len Đỏ Cổ Tròn",
        handle: "ao-len-do-co-tron",
        category: "Áo len",
        gender: "unisex",
        color: "Đỏ",
        description:
          "Áo len cổ tròn gam đỏ tươi, đan sợi mềm không gây ngứa. Form suông dễ mặc cho cả nam và nữ, hợp với quần jeans hoặc chân váy.",
        vnd: 389000,
      },
      {
        title: "Áo Len Cổ Lọ Xanh Rêu",
        handle: "ao-len-co-lo-xanh-reu",
        category: "Áo len",
        gender: "nu",
        color: "Xanh rêu",
        description:
          "Áo len cổ lọ màu xanh rêu trầm, dáng rộng vừa phải. Giữ ấm phần cổ, mặc riêng hoặc lót trong áo khoác đều gọn.",
        vnd: 429000,
      },
      {
        title: "Áo Khoác Dạ Dáng Dài Nam",
        handle: "ao-khoac-da-dang-dai-nam",
        category: "Áo khoác",
        gender: "nam",
        color: "Nâu",
        description:
          "Áo khoác dạ dáng dài qua hông, cổ bẻ hai hàng khuy. Vải dạ dày đứng form, lót trong trơn dễ mặc cùng áo len.",
        vnd: 1290000,
      },
      {
        title: "Cardigan Len Kem Nữ",
        handle: "cardigan-len-kem-nu",
        category: "Áo len",
        gender: "nu",
        color: "Kem",
        description:
          "Cardigan len màu kem, cài khuy phía trước. Khoác ngoài áo thun hay váy đều hợp, đủ ấm cho những ngày se lạnh.",
        vnd: 459000,
      },
    ],
  },
  {
    title: "Năm Mới 2027",
    handle: "nam-moi-2027",
    metadata: {
      thumbnail: "/hero/cover-nam-moi-2027.jpg",
      description:
        "Áo dài cách tân, sơ mi linen và blazer cho những ngày đầu năm.",
      eyebrow: "Đón Tết 2027",
      hero_image: "/hero/campaign-nam-moi-2027.jpg",
      intro:
        "Trang phục cho những ngày đầu năm — từ buổi chúc Tết gia đình đến chuyến du xuân: áo dài cách tân, sơ mi linen, blazer và áo nỉ gam đỏ.",
      story_title: "Mặc đẹp ngày đầu năm",
      story_body:
        "Sắc đỏ cho ngày vui, trắng và be cho sự nhẹ nhàng. Mỗi thiết kế được chọn để mặc được cả sau Tết: áo dài cách tân cho ngày lễ, blazer và sơ mi cho ngày đi làm trở lại.",
      story_image: "/hero/story-nam-moi-2027.jpg",
      season_start: "2026-12-15",
      season_end: "2027-02-14",
    },
    products: [
      {
        title: "Áo Dài Cách Tân Đỏ",
        handle: "ao-dai-cach-tan-do",
        category: "Áo dài",
        gender: "nu",
        color: "Đỏ",
        description:
          "Áo dài cách tân màu đỏ, tà ngắn ngang gối, cổ tròn thấp. Dáng suông dễ di chuyển, mặc cùng quần ống rộng hoặc chân váy.",
        vnd: 890000,
      },
      {
        title: "Sơ Mi Linen Trắng Nam",
        handle: "so-mi-linen-trang-nam",
        category: "Sơ mi",
        gender: "nam",
        color: "Trắng",
        description:
          "Sơ mi linen trắng dài tay, vải thoáng và mát. Mặc sơ vin đi chúc Tết hoặc thả ngoài khi du xuân.",
        vnd: 399000,
      },
      {
        title: "Blazer Oversize Be Nữ",
        handle: "blazer-oversize-be-nu",
        category: "Áo khoác",
        gender: "nu",
        color: "Be",
        description:
          "Blazer dáng rộng màu be, vai đứng, một hàng khuy. Khoác ngoài áo dài cách tân hay váy liền đều gọn gàng.",
        vnd: 790000,
      },
      {
        title: "Áo Nỉ Đỏ Đô Nam",
        handle: "ao-ni-do-do-nam",
        category: "Áo len",
        gender: "nam",
        color: "Đỏ đô",
        description:
          "Áo nỉ cổ tròn màu đỏ đô, mặt trong chải bông mềm. Gam đỏ trầm dễ mặc ngày Tết mà không quá nổi.",
        vnd: 359000,
      },
    ],
  },
];

export default async function seedSeasonalCollectionsVn({
  container,
}: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const log = (message: string) => logger.info(`[seed-seasonal] ${message}`);

  // --- Lookups shared by every product ---
  const { data: channels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  });
  const salesChannel =
    channels.find((c) => c.name === "Default Sales Channel") ?? channels[0];
  const { data: profiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });
  const shippingProfile = profiles[0];
  if (!salesChannel || !shippingProfile) {
    throw new Error(
      "Thiếu sales channel hoặc shipping profile — chạy seed-fashion-vn.ts trước."
    );
  }

  // --- Categories (type categories are created on demand) ---
  const { data: existingCats } = await query.graph({
    entity: "product_category",
    fields: ["id", "name"],
  });
  const catByName = new Map<string, string>(
    existingCats.map((c) => [c.name, c.id])
  );
  if (!catByName.has("Nam") || !catByName.has("Nữ")) {
    throw new Error(
      "Thiếu danh mục Nam/Nữ — chạy seed-fashion-vn.ts trước."
    );
  }
  const allProducts = COLLECTIONS.flatMap((c) => c.products);
  const missingCats = [...new Set(allProducts.map((p) => p.category))].filter(
    (name) => !catByName.has(name)
  );
  if (missingCats.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCats.map((name) => ({
          name,
          is_active: true,
        })),
      },
    });
    result.forEach((c) => catByName.set(c.name, c.id));
    log(`Đã tạo danh mục: ${missingCats.join(", ")}`);
  }

  const categoryIds = (p: SeasonalProduct): string[] => {
    const gender =
      p.gender === "nam"
        ? ["Nam"]
        : p.gender === "nu"
          ? ["Nữ"]
          : ["Nam", "Nữ"];
    return [p.category, ...gender].map((name) => catByName.get(name)!);
  };

  // --- Collections ---
  const { data: existingCollections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle", "metadata"],
  });
  const collectionByHandle = new Map<string, string>(
    existingCollections.map((c) => [c.handle, c.id])
  );

  // A sample collection seeded before its video existed gets the video added.
  // Only when the key was never set: a video an operator chose or cleared in
  // admin is left alone.
  for (const c of COLLECTIONS) {
    const existing = existingCollections.find((e) => e.handle === c.handle);
    const metadata = (existing?.metadata ?? {}) as Record<string, unknown>;
    if (!existing || !c.metadata.hero_video || "hero_video" in metadata) {
      continue;
    }
    await updateCollectionsWorkflow(container).run({
      input: {
        selector: { id: existing.id },
        update: {
          metadata: { ...metadata, hero_video: c.metadata.hero_video },
        },
      },
    });
    log(`Đã thêm video cho bộ sưu tập: ${c.title}`);
  }
  const collectionsToCreate = COLLECTIONS.filter(
    (c) => !collectionByHandle.has(c.handle)
  );
  if (collectionsToCreate.length) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: collectionsToCreate.map((c) => ({
          title: c.title,
          handle: c.handle,
          metadata: c.metadata,
        })),
      },
    });
    result.forEach((c) => collectionByHandle.set(c.handle, c.id));
    log(
      `Đã tạo bộ sưu tập: ${collectionsToCreate.map((c) => c.title).join(", ")}`
    );
  } else {
    log("Bộ sưu tập theo mùa đã tồn tại, bỏ qua tạo mới.");
  }

  // --- Products ---
  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  });
  const existingHandles = new Set(existingProducts.map((p) => p.handle));
  const productsToCreate = COLLECTIONS.flatMap((c) =>
    c.products
      .filter((p) => !existingHandles.has(p.handle))
      .map((p) => ({ ...p, collectionId: collectionByHandle.get(c.handle)! }))
  );

  if (!productsToCreate.length) {
    log("Sản phẩm theo mùa đã tồn tại, bỏ qua.");
    return;
  }

  await createProductsWorkflow(container).run({
    input: {
      products: productsToCreate.map((p) => ({
        title: p.title,
        handle: p.handle,
        description: p.description,
        status: ProductStatus.PUBLISHED,
        collection_id: p.collectionId,
        category_ids: categoryIds(p),
        shipping_profile_id: shippingProfile.id,
        weight: 400,
        images: productPhotos(p.handle).map((url) => ({ url })),
        thumbnail: productPhotos(p.handle)[0],
        options: [
          { title: "Size", values: SIZES },
          { title: "Color", values: [p.color] },
        ],
        variants: SIZES.map((size) => ({
          title: `${size} / ${p.color}`,
          sku: `${p.handle}-${size}`.toUpperCase(),
          options: { Size: size, Color: p.color },
          prices: [{ amount: p.vnd, currency_code: "vnd" }],
        })),
        sales_channels: [{ id: salesChannel.id }],
      })),
    },
  });
  log(`Đã tạo ${productsToCreate.length} sản phẩm theo mùa.`);

  // Stock for the new variants at the first location (same as the main seed).
  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  });
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "location_levels.id"],
  });
  const withoutStock = inventoryItems.filter(
    (item) => !item.location_levels?.length
  );
  if (locations[0] && withoutStock.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: withoutStock.map((item) => ({
          location_id: locations[0].id,
          inventory_item_id: item.id,
          stocked_quantity: 100,
        })),
      },
    });
    log(`Đã tạo tồn kho cho ${withoutStock.length} biến thể.`);
  }
}
