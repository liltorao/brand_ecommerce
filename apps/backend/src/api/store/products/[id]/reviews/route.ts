import {
  AuthenticatedMedusaRequest,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { createProductReviewWorkflow } from "../../../../../workflows/create-product-review";
import { PRODUCT_REVIEW_MODULE } from "../../../../../modules/product-review";
import { CreateReviewSchema } from "./validators";

// GET /store/products/:id/reviews — public list of APPROVED reviews for a
// product, plus aggregate rating. No auth (reading reviews is public).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;
  const service = req.scope.resolve(PRODUCT_REVIEW_MODULE);

  const [reviews, count] = await service.listAndCountProductReviews(
    { product_id: id, status: "approved" },
    { order: { created_at: "DESC" } }
  );

  const averageRating = reviews.length
    ? reviews.reduce(
        (sum: number, review: { rating: number }) => sum + review.rating,
        0
      ) / reviews.length
    : 0;

  // This endpoint is public, so only shopper-facing fields leave the server:
  // never the customer id or moderation status, and no name on a review the
  // author marked anonymous.
  const publicReviews = reviews.map((review) => ({
    id: review.id,
    product_id: review.product_id,
    customer_name: review.is_anonymous ? null : review.customer_name,
    rating: review.rating,
    title: review.title,
    content: review.content,
    images: review.images,
    is_anonymous: review.is_anonymous,
    created_at: review.created_at,
  }));

  return res.json({
    reviews: publicReviews,
    count,
    average_rating: Math.round(averageRating * 10) / 10,
  });
}

// POST /store/products/:id/reviews — authenticated customer creates a review
// (starts in "pending" until an admin approves it).
export async function POST(
  req: AuthenticatedMedusaRequest<CreateReviewSchema>,
  res: MedusaResponse
) {
  const { id } = req.params;
  const customerId = req.auth_context.actor_id;
  const { rating, title, content, images, is_anonymous, customer_name } =
    req.validatedBody;

  const { result } = await createProductReviewWorkflow(req.scope).run({
    input: {
      product_id: id,
      customer_id: customerId,
      customer_name: customer_name ?? null,
      rating,
      title: title ?? null,
      content: content ?? null,
      images: images ?? null,
      is_anonymous: is_anonymous ?? false,
    },
  });

  return res.json({ review: result.review });
}
