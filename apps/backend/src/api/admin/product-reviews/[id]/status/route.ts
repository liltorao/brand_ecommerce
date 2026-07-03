import {
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { setProductReviewStatusWorkflow } from "../../../../../workflows/set-product-review-status";
import { SetReviewStatusSchema } from "./validators";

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

  return res.json({ review: result.review });
}
