import { Module } from "@medusajs/framework/utils";
import StoreContentModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution).
export const STORE_CONTENT_MODULE = "storeContent";

export default Module(STORE_CONTENT_MODULE, {
  service: StoreContentModuleService,
});
