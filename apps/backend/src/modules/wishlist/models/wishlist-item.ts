import { model } from "@medusajs/framework/utils";

// A single wishlisted product for a customer. Product is referenced by id
// (text) rather than a module link — the storefront hydrates full priced
// products via the existing product list API, so no cross-module link is
// needed here (keeps the module isolated and migration-light).
const WishlistItem = model
  .define("wishlist_item", {
    id: model.id().primaryKey(),
    customer_id: model.text(),
    product_id: model.text(),
  })
  .indexes([
    {
      on: ["customer_id", "product_id"],
      unique: true,
    },
  ]);

export default WishlistItem;
