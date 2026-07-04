import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  deleteProductsWorkflow,
  deleteRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

// Turn the demo store into a Vietnam-only store:
//   1. delete the "Europe" (EUR) region so every cart resolves to Việt Nam and
//      the checkout can no longer hit "country vn is not within region Europe",
//   2. remove the leftover English demo products (EUR-only, not part of the
//      Puzzles VN catalogue) — releasing their leftover test-order inventory
//      reservations first, otherwise deletion is blocked,
//   3. drop EUR/USD from the store currencies, leaving VND as the only (default)
//      currency so the admin dashboard and storefront both operate in VND.
// Idempotent: each step checks current state and skips when already done. Region
// deletion is soft (orders keep their snapshot), so historical orders still read.
// Run: npx medusa exec ./src/scripts/make-store-vn-only.ts

const DEMO_HANDLES = ["sweatshirt", "shorts", "sweatpants", "t-shirt"];

export default async function makeStoreVnOnly({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  logger.info("[vn-only] Bắt đầu chuyển store sang VN-only...");

  // --- 1. Delete every non-VND region (the demo "Europe"/EUR region) ---
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code"],
  });
  const nonVndRegions = regions.filter((r) => r.currency_code !== "vnd");
  if (nonVndRegions.length) {
    await deleteRegionsWorkflow(container).run({
      input: { ids: nonVndRegions.map((r) => r.id) },
    });
    logger.info(
      `[vn-only] Đã xoá region: ${nonVndRegions.map((r) => r.name).join(", ")}`
    );
  } else {
    logger.info("[vn-only] Chỉ còn region VND, bỏ qua.");
  }

  // --- 2. Delete English demo products (EUR-only) ---
  const { data: demoProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "variants.inventory_items.inventory_item_id"],
    filters: { handle: DEMO_HANDLES },
  });
  if (demoProducts.length) {
    // Release any inventory reservations held by leftover test orders/carts,
    // otherwise the products can't be deleted.
    const inventoryItemIds = demoProducts.flatMap(
      (p: any) =>
        p.variants?.flatMap(
          (v: any) =>
            v.inventory_items?.map((ii: any) => ii.inventory_item_id) ?? []
        ) ?? []
    );
    if (inventoryItemIds.length) {
      const inventory = container.resolve(Modules.INVENTORY);
      const reservations = await inventory.listReservationItems({
        inventory_item_id: inventoryItemIds,
      });
      if (reservations.length) {
        await inventory.deleteReservationItems(reservations.map((r) => r.id));
        logger.info(
          `[vn-only] Đã giải phóng ${reservations.length} reservation tồn kho (order test).`
        );
      }
    }

    await deleteProductsWorkflow(container).run({
      input: { ids: demoProducts.map((p) => p.id) },
    });
    logger.info(
      `[vn-only] Đã xoá ${demoProducts.length} sản phẩm demo: ${demoProducts
        .map((p) => p.handle)
        .join(", ")}`
    );
  } else {
    logger.info("[vn-only] Không còn sản phẩm demo, bỏ qua.");
  }

  // --- 3. Keep VND as the sole store currency ---
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code"],
  });
  const store = stores[0];
  const currencies = (store.supported_currencies ?? []) as Array<{
    currency_code: string;
  }>;
  if (currencies.some((c) => c.currency_code !== "vnd")) {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [{ currency_code: "vnd", is_default: true }],
        },
      },
    });
    logger.info("[vn-only] Store chỉ còn tiền tệ VND (mặc định).");
  } else {
    logger.info("[vn-only] Store đã VND-only, bỏ qua.");
  }

  logger.info("[vn-only] Hoàn tất. Store giờ chỉ bán ở Việt Nam (VND).");
}
