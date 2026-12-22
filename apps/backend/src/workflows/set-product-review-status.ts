import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  setProductReviewStatusStep,
  type SetProductReviewStatusInput,
} from "./steps/set-product-review-status";

export const setProductReviewStatusWorkflow = createWorkflow(
  "set-product-review-status",
  function (input: SetProductReviewStatusInput) {
    const review = setProductReviewStatusStep(input);
    return new WorkflowResponse({ review });
  }
);

export default setProductReviewStatusWorkflow;
