import { MedusaService } from "@medusajs/framework/utils";
import WishlistItem from "./models/wishlist-item";

// Auto-generates CRUD for WishlistItem (createWishlistItems, listWishlistItems,
// deleteWishlistItems, ...). Business logic lives in workflows, not here.
class WishlistModuleService extends MedusaService({
  WishlistItem,
}) {}

export default WishlistModuleService;
