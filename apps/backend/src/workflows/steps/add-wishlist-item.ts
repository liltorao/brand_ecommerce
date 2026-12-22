import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { WISHLIST_MODULE } from "../../modules/wishlist";

export type AddWishlistItemInput = {
  customer_id: string;
  product_id: string;
};

// Idempotent add: if the product is already wishlisted for this customer, the
// existing item is returned and no new row is created (no compensation).
export const addWishlistItemStep = createStep(
  "add-wishlist-item",
  async ({ customer_id, product_id }: AddWishlistItemInput, { container }) => {
    const wishlistService = container.resolve(WISHLIST_MODULE);

    const existing = await wishlistService.listWishlistItems({
      customer_id,
      product_id,
    });

    if (existing.length) {
      return new StepResponse(existing[0], null);
    }

    const item = await wishlistService.createWishlistItems({
      customer_id,
      product_id,
    });

    return new StepResponse(item, item.id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const wishlistService = container.resolve(WISHLIST_MODULE);
    await wishlistService.deleteWishlistItems(id);
  }
);
