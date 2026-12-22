import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createTaxRegionsWorkflow,
  updateProductCategoriesWorkflow,
  updateProductsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import { PRODUCT_REVIEW_MODULE } from "../modules/product-review";
import { vnShippingPrices } from "./shared/vn-shipping";

// Idempotent Vietnam fashion seed — adds a VN/VND region, VND currency, a VN
// service zone + shipping option, fashion products (áo thun / hoodie / sơ mi)
// priced in VND, and approved product reviews so the storefront shows real
// content under /vn. Safe to re-run: existing rows (by name/handle) are skipped.
// Run: npx medusa exec ./src/scripts/seed-fashion-vn.ts

// Product photos are self-hosted by the storefront (apps/storefront/public/
// products/<handle>-<n>.jpg, three portrait shots each; sources in CREDITS.txt
// there). Stored as storefront-relative paths, like collection/category covers.
const PHOTOS_PER_PRODUCT = 3;
const photos = (handle: string) =>
  Array.from(
    { length: PHOTOS_PER_PRODUCT },
    (_, i) => `/products/${handle}-${i + 1}.jpg`
  );
const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Đen", "Trắng", "Xám"];

type SeedProduct = {
  title: string;
  handle: string;
  category: string;
  // Gender facet → drives the "Nam"/"Nữ" nav tabs. "unisex" products belong to
  // both gender categories (a product can be in multiple categories in Medusa).
  gender: "nam" | "nu" | "unisex";
  description: string;
  vnd: number;
  eur: number;
  images: string[];
};

const PRODUCTS: SeedProduct[] = [
  {
    title: "Áo Thun Cotton Basic Nam",
    handle: "ao-thun-cotton-basic-nam",
    category: "Áo thun",
    gender: "nam",
    description:
      "Áo thun cotton 100% co giãn nhẹ, form regular chuẩn dáng. Chất vải dày dặn, thoáng mát, dễ phối đồ hằng ngày.",
    vnd: 199000,
    eur: 12,
    images: photos("ao-thun-cotton-basic-nam"),
  },
  {
    title: "Áo Thun Oversize Nữ",
    handle: "ao-thun-oversize-nu",
    category: "Áo thun",
    gender: "nu",
    description:
      "Áo thun form oversize trẻ trung, chất cotton mềm mịn. Phù hợp phong cách streetwear năng động.",
    vnd: 229000,
    eur: 13,
    images: photos("ao-thun-oversize-nu"),
  },
  {
    title: "Áo Polo Cotton Cao Cấp",
    handle: "ao-polo-cotton-cao-cap",
    category: "Áo thun",
    gender: "nam",
    description:
      "Áo polo cổ bẻ thanh lịch, chất cotton pique thoáng khí. Lịch sự cho cả đi làm lẫn dạo phố.",
    vnd: 259000,
    eur: 15,
    images: photos("ao-polo-cotton-cao-cap"),
  },
  {
    title: "Hoodie Nỉ Bông Unisex",
    handle: "hoodie-ni-bong-unisex",
    category: "Hoodie",
    gender: "unisex",
    description:
      "Hoodie nỉ bông dày dặn, giữ ấm tốt, mũ 2 lớp. Form unisex thoải mái cho mùa thu đông.",
    vnd: 399000,
    eur: 22,
    images: photos("hoodie-ni-bong-unisex"),
  },
  {
    title: "Hoodie Zip Basic",
    handle: "hoodie-zip-basic",
    category: "Hoodie",
    gender: "unisex",
    description:
      "Áo hoodie khóa kéo tiện lợi, chất nỉ chân cua mềm mại. Dễ mặc dễ cởi, phối layer cực hợp.",
    vnd: 449000,
    eur: 25,
    images: photos("hoodie-zip-basic"),
  },
  {
    title: "Hoodie Croptop Nữ",
    handle: "hoodie-croptop-nu",
    category: "Hoodie",
    gender: "nu",
    description:
      "Hoodie croptop cá tính, chất nỉ mỏng nhẹ phù hợp khí hậu Việt Nam. Trẻ trung, năng động.",
    vnd: 359000,
    eur: 20,
    images: photos("hoodie-croptop-nu"),
  },
  {
    title: "Sơ Mi Oxford Dài Tay Nam",
    handle: "so-mi-oxford-dai-tay-nam",
    category: "Sơ mi",
    gender: "nam",
    description:
      "Sơ mi Oxford cotton dài tay, form slim lịch lãm. Ít nhăn, đứng form, hợp môi trường công sở.",
    vnd: 349000,
    eur: 20,
    images: photos("so-mi-oxford-dai-tay-nam"),
  },
  {
    title: "Sơ Mi Lụa Nữ",
    handle: "so-mi-lua-nu",
    category: "Sơ mi",
    gender: "nu",
    description:
      "Sơ mi chất lụa mềm rũ, tôn dáng và sang trọng. Dễ phối cùng chân váy hoặc quần âu.",
    vnd: 379000,
    eur: 21,
    images: photos("so-mi-lua-nu"),
  },
];

const REVIEWS = [
  { name: "Minh Anh", rating: 5, content: "Chất vải đẹp, form chuẩn như mô tả. Sẽ ủng hộ tiếp!" },
  { name: "Quốc Huy", rating: 4, content: "Áo mặc thoải mái, giao hàng nhanh. Màu hơi khác ảnh chút." },
  { name: "Thu Hà", rating: 5, content: "Rất hài lòng, đường may chắc chắn, đáng tiền." },
];

export default async function seedFashionVn({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  logger.info("[seed-vn] Bắt đầu seed dữ liệu thời trang VN...");

  // --- Sales channel + shipping profile (reuse existing) ---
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

  // --- Add VND to store currencies ---
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code", "supported_currencies.is_default"],
  });
  const store = stores[0];
  const supported = (store.supported_currencies ?? []) as Array<{
    currency_code: string;
    is_default: boolean;
  }>;
  const hasVnd = supported.some((c) => c.currency_code === "vnd");
  if (!hasVnd) {
    const currencies = [
      ...supported.map((c) => ({
        currency_code: c.currency_code,
        is_default: c.is_default,
      })),
      { currency_code: "vnd", is_default: false },
    ];
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: { name: "Puzzles", supported_currencies: currencies },
      },
    });
    logger.info("[seed-vn] Đã thêm VND vào store.");
  }

  // --- VN region ---
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code"],
  });
  let vnRegion: { id: string } | undefined = regions.find(
    (r) => r.currency_code === "vnd"
  );
  if (!vnRegion) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Việt Nam",
            currency_code: "vnd",
            countries: ["vn"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    });
    vnRegion = result[0];
    logger.info("[seed-vn] Đã tạo region Việt Nam (VND).");

    try {
      await createTaxRegionsWorkflow(container).run({
        input: [{ country_code: "vn", provider_id: "tp_system" }],
      });
    } catch (e) {
      logger.warn(`[seed-vn] Bỏ qua tax region VN: ${(e as Error).message}`);
    }
  }

  // --- VN shipping options (self-fulfilled model) ---
  // The merchant produces goods in-house and either self-delivers or hands the
  // parcel to a carrier it books itself — everything runs through Medusa's
  // `manual` fulfillment provider, with NO integrated 3rd-party shipping API.
  // Idempotent: the VN service zone and each option are created only if missing
  // (matched by name), so re-running the seed won't duplicate them.
  try {
    const { data: fsets } = await query.graph({
      entity: "fulfillment_set",
      fields: ["id", "service_zones.id", "service_zones.name"],
    });
    const fset = fsets[0];
    if (fset) {
      const fulfillment = container.resolve(Modules.FULFILLMENT);
      let vnZone = fset.service_zones?.find(
        (z: { id: string; name: string }) => z.name === "Việt Nam"
      );
      if (!vnZone) {
        const created = await fulfillment.createServiceZones({
          fulfillment_set_id: fset.id,
          name: "Việt Nam",
          geo_zones: [{ country_code: "vn", type: "country" }],
        });
        vnZone = Array.isArray(created) ? created[0] : created;
      }

      const desiredOptions = [
        {
          name: "Giao qua đơn vị vận chuyển",
          amount: 30000,
          type: {
            label: "Vận chuyển",
            description: "Shop tự gửi hàng qua đơn vị vận chuyển, giao 2-4 ngày.",
            code: "carrier-vn",
          },
        },
        {
          name: "Tự giao nội thành",
          amount: 25000,
          type: {
            label: "Tự giao",
            description: "Shop trực tiếp giao trong nội thành, nhận trong ngày.",
            code: "self-local-vn",
          },
        },
      ];

      const { data: existingOpts } = await query.graph({
        entity: "shipping_option",
        fields: ["id", "name"],
      });
      const existingOptNames = new Set(
        existingOpts.map((o: { name: string }) => o.name)
      );
      const optsToCreate = desiredOptions.filter(
        (o) => !existingOptNames.has(o.name)
      );

      if (optsToCreate.length) {
        await createShippingOptionsWorkflow(container).run({
          input: optsToCreate.map((o) => ({
            name: o.name,
            price_type: "flat" as const,
            provider_id: "manual_manual",
            service_zone_id: vnZone!.id,
            shipping_profile_id: shippingProfile.id,
            type: o.type,
            prices: vnShippingPrices(vnRegion!.id, o.amount),
            rules: [
              { attribute: "enabled_in_store", value: "true", operator: "eq" },
              { attribute: "is_return", value: "false", operator: "eq" },
            ],
          })),
        });
        logger.info(
          `[seed-vn] Đã tạo ${optsToCreate.length} shipping option VN (tự giao).`
        );
      }
    }
  } catch (e) {
    logger.warn(`[seed-vn] Bỏ qua shipping VN: ${(e as Error).message}`);
  }

  // --- Categories (type + gender) ---
  // Gender categories power the "Nam"/"Nữ" storefront nav tabs. English handles
  // (men/women) so the nav can link to /categories/men & /categories/women.
  const typeCategoryNames = ["Áo thun", "Hoodie", "Sơ mi"];
  const genderCategories = [
    { name: "Nam", handle: "men" },
    { name: "Nữ", handle: "women" },
  ];
  const { data: existingCats } = await query.graph({
    entity: "product_category",
    fields: ["id", "name", "handle"],
  });
  const catByName = new Map<string, string>(
    existingCats.map((c) => [c.name, c.id])
  );

  const missingType = typeCategoryNames
    .filter((n) => !catByName.has(n))
    .map((name) => ({ name, is_active: true }));
  const missingGender = genderCategories
    .filter((g) => !catByName.has(g.name))
    .map((g) => ({ name: g.name, handle: g.handle, is_active: true }));
  const catsToCreate = [...missingType, ...missingGender];
  if (catsToCreate.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: { product_categories: catsToCreate },
    });
    result.forEach((c) => catByName.set(c.name, c.id));
    logger.info(
      `[seed-vn] Đã tạo categories: ${catsToCreate.map((c) => c.name).join(", ")}`
    );
  }

  // Reconcile gender handles to English (fixes categories seeded earlier as
  // nam/nu). Runs per category since each needs a distinct handle.
  for (const g of genderCategories) {
    const existing = existingCats.find((c) => c.name === g.name);
    if (existing && existing.handle !== g.handle) {
      await updateProductCategoriesWorkflow(container).run({
        input: { selector: { id: existing.id }, update: { handle: g.handle } },
      });
      logger.info(`[seed-vn] Đổi handle ${g.name}: ${existing.handle} → ${g.handle}`);
    }
  }

  // A product belongs to its type category + gender category(ies); unisex → both.
  const genderCatIds = (gender: SeedProduct["gender"]): string[] => {
    if (gender === "nam") return [catByName.get("Nam")!];
    if (gender === "nu") return [catByName.get("Nữ")!];
    return [catByName.get("Nam")!, catByName.get("Nữ")!];
  };
  const desiredCatIds = (p: SeedProduct): string[] => [
    catByName.get(p.category)!,
    ...genderCatIds(p.gender),
  ];

  // --- Products (skip existing handles) ---
  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  });
  const existingHandles = new Set(existingProducts.map((p) => p.handle));
  const toCreate = PRODUCTS.filter((p) => !existingHandles.has(p.handle));

  if (toCreate.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: toCreate.map((p) => ({
          title: p.title,
          handle: p.handle,
          description: p.description,
          status: ProductStatus.PUBLISHED,
          category_ids: desiredCatIds(p),
          shipping_profile_id: shippingProfile.id,
          weight: 300,
          images: p.images.map((url) => ({ url })),
          options: [
            { title: "Size", values: SIZES },
            { title: "Color", values: COLORS },
          ],
          variants: SIZES.flatMap((size) =>
            COLORS.map((color) => ({
              title: `${size} / ${color}`,
              sku: `${p.handle}-${size}-${color}`.toUpperCase().replace(/[^A-Z0-9-]/g, ""),
              options: { Size: size, Color: color },
              prices: [
                { amount: p.vnd, currency_code: "vnd" },
                { amount: p.eur, currency_code: "eur" },
              ],
            }))
          ),
          sales_channels: [{ id: salesChannel.id }],
        })),
      },
    });
    logger.info(`[seed-vn] Đã tạo ${toCreate.length} sản phẩm.`);

    // Inventory levels for the new variants (stock at first location).
    const { data: locations } = await query.graph({
      entity: "stock_location",
      fields: ["id"],
    });
    const { data: invItems } = await query.graph({
      entity: "inventory_item",
      fields: ["id", "location_levels.id"],
    });
    const missingLevels = invItems.filter(
      (i: any) => !i.location_levels?.length
    );
    if (locations[0] && missingLevels.length) {
      await createInventoryLevelsWorkflow(container).run({
        input: {
          inventory_levels: missingLevels.map((i) => ({
            location_id: locations[0].id,
            inventory_item_id: i.id,
            stocked_quantity: 500,
          })),
        },
      });
      logger.info(`[seed-vn] Đã tạo tồn kho cho ${missingLevels.length} biến thể.`);
    }
  } else {
    logger.info("[seed-vn] Sản phẩm VN đã tồn tại, bỏ qua.");
  }

  // --- Backfill gender categories on products created before this facet ---
  // (idempotent: only updates products missing a desired category link).
  const { data: seededProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "categories.id"],
  });
  const productsToRelink: { id: string; category_ids: string[] }[] = [];
  for (const p of PRODUCTS) {
    const existing = seededProducts.find((sp) => sp.handle === p.handle);
    if (!existing) continue;
    const currentIds: string[] = (existing.categories ?? [])
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((c) => c.id);
    const desired = desiredCatIds(p);
    if (desired.some((id) => !currentIds.includes(id))) {
      productsToRelink.push({
        id: existing.id,
        category_ids: Array.from(new Set([...currentIds, ...desired])),
      });
    }
  }
  if (productsToRelink.length) {
    await updateProductsWorkflow(container).run({
      input: { products: productsToRelink },
    });
    logger.info(
      `[seed-vn] Gán gender category cho ${productsToRelink.length} sản phẩm.`
    );
  }

  // --- Approved reviews (seed a few per newly-created product) ---
  const reviewService = container.resolve(PRODUCT_REVIEW_MODULE);
  const { data: vnProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
    filters: { handle: PRODUCTS.map((p) => p.handle) },
  });
  let reviewsCreated = 0;
  for (const product of vnProducts) {
    const [, count] = await reviewService.listAndCountProductReviews({
      product_id: product.id,
    });
    if (count > 0) continue;
    await reviewService.createProductReviews(
      REVIEWS.map((r) => ({
        product_id: product.id,
        customer_id: null,
        customer_name: r.name,
        rating: r.rating,
        title: null,
        content: r.content,
        images: null,
        is_anonymous: false,
        status: "approved" as const,
      }))
    );
    reviewsCreated += REVIEWS.length;
  }
  logger.info(`[seed-vn] Đã tạo ${reviewsCreated} đánh giá (approved).`);

  logger.info("[seed-vn] Hoàn tất seed dữ liệu thời trang VN.");
}
