import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createProductReviewStep,
  type CreateProductReviewInput,
} from "./steps/create-product-review";

export const createProductReviewWorkflow = createWorkflow(
  "create-product-review",
  function (input: CreateProductReviewInput) {
    const review = createProductReviewStep(input);
    return new WorkflowResponse({ review });
  }
);

export default createProductReviewWorkflow;
