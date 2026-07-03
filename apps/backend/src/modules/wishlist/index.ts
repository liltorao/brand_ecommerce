import { Module } from "@medusajs/framework/utils";
import WishlistModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution).
export const WISHLIST_MODULE = "wishlist";

export default Module(WISHLIST_MODULE, {
  service: WishlistModuleService,
});
