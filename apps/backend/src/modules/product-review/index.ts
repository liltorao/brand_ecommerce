import { Module } from "@medusajs/framework/utils";
import ProductReviewModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution), even
// though the folder is kebab-case.
export const PRODUCT_REVIEW_MODULE = "productReview";

export default Module(PRODUCT_REVIEW_MODULE, {
  service: ProductReviewModuleService,
});
