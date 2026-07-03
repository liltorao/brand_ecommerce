import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { PRODUCT_REVIEW_MODULE } from "../../../modules/product-review";

// GET /admin/product-reviews — moderation list. Optional ?status= filter.
// Auto-protected (all /admin/* routes require an authenticated admin user).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(PRODUCT_REVIEW_MODULE);

  const status = req.query.status as string | undefined;
  const filters = status ? { status } : {};

  const [reviews, count] = await service.listAndCountProductReviews(filters, {
    order: { created_at: "DESC" },
  });

  return res.json({ reviews, count });
}
