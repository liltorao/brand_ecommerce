import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { PRODUCT_REVIEW_MODULE } from "../../modules/product-review";

export type CreateProductReviewInput = {
  product_id: string;
  customer_id?: string | null;
  customer_name?: string | null;
  rating: number;
  title?: string | null;
  content?: string | null;
  images?: string[] | null;
  is_anonymous?: boolean;
};

// Creates a review in "pending" status (awaiting admin moderation). Rating is
// validated here (business rule belongs in the step, not the route).
export const createProductReviewStep = createStep(
  "create-product-review",
  async (input: CreateProductReviewInput, { container }) => {
    if (input.rating < 1 || input.rating > 5) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Rating phải từ 1 đến 5."
      );
    }

    const service = container.resolve(PRODUCT_REVIEW_MODULE);

    const review = await service.createProductReviews({
      product_id: input.product_id,
      customer_id: input.customer_id ?? null,
      customer_name: input.customer_name ?? null,
      rating: input.rating,
      title: input.title ?? null,
      content: input.content ?? null,
      // Stored in a JSONB column; Medusa types json() as an object so cast the
      // string[] of image URLs through unknown (arrays are valid JSON).
      images: (input.images ?? null) as unknown as Record<
        string,
        unknown
      > | null,
      is_anonymous: input.is_anonymous ?? false,
      status: "pending",
    });

    return new StepResponse(review, review.id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(PRODUCT_REVIEW_MODULE);
    await service.deleteProductReviews(id);
  }
);
