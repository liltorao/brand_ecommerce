import { MedusaService } from "@medusajs/framework/utils";
import ProductReview from "./models/product-review";

// Auto-generates CRUD for ProductReview (createProductReviews,
// listAndCountProductReviews, updateProductReviews, ...).
class ProductReviewModuleService extends MedusaService({
  ProductReview,
}) {}

export default ProductReviewModuleService;
