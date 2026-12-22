import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { WISHLIST_MODULE } from "../../modules/wishlist";

export type RemoveWishlistItemInput = {
  customer_id: string;
  product_id: string;
};

export const removeWishlistItemStep = createStep(
  "remove-wishlist-item",
  async ({ customer_id, product_id }: RemoveWishlistItemInput, { container }) => {
    const wishlistService = container.resolve(WISHLIST_MODULE);

    const items = await wishlistService.listWishlistItems({
      customer_id,
      product_id,
    });
    const ids = items.map((item: { id: string }) => item.id);

    if (ids.length) {
      await wishlistService.deleteWishlistItems(ids);
    }

    return new StepResponse({ removed: ids });
  }
);
