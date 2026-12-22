import {
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { setProductReviewStatusWorkflow } from "../../../../../workflows/set-product-review-status";
import { SetReviewStatusSchema } from "./validators";
import { revalidateStorefront } from "../../../../../lib/revalidate-storefront";

// POST /admin/product-reviews/:id/status — approve/reject/reset a review.
// Auto-protected (admin). Body validated by SetReviewStatusSchema middleware.
export async function POST(
  req: MedusaRequest<SetReviewStatusSchema>,
  res: MedusaResponse
) {
  const { id } = req.params;
  const { status } = req.validatedBody;

  const { result } = await setProductReviewStatusWorkflow(req.scope).run({
    input: { id, status },
  });

  // Approving or rejecting changes what the product page shows.
  await revalidateStorefront(["reviews"], req.scope.resolve("logger"));

  return res.json({ review: result.review });
}
