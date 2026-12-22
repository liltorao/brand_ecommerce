import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { PRODUCT_REVIEW_MODULE } from "../../modules/product-review";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type SetProductReviewStatusInput = {
  id: string;
  status: ReviewStatus;
};

export const setProductReviewStatusStep = createStep(
  "set-product-review-status",
  async ({ id, status }: SetProductReviewStatusInput, { container }) => {
    const service = container.resolve(PRODUCT_REVIEW_MODULE);

    // Capture previous status so the mutation can be rolled back.
    const previous = await service.retrieveProductReview(id);

    const review = await service.updateProductReviews({ id, status });

    return new StepResponse(review, { id, status: previous.status });
  },
  async (prev, { container }) => {
    if (!prev) {
      return;
    }
    const service = container.resolve(PRODUCT_REVIEW_MODULE);
    await service.updateProductReviews({ id: prev.id, status: prev.status });
  }
);
