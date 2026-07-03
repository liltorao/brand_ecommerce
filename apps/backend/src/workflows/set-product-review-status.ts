import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { setProductReviewStatusStep } from "./steps/set-product-review-status";

type Input = {
  id: string;
  status: "pending" | "approved" | "rejected";
};

export const setProductReviewStatusWorkflow = createWorkflow(
  "set-product-review-status",
  function (input: Input) {
    const review = setProductReviewStatusStep(input);
    return new WorkflowResponse({ review });
  }
);

export default setProductReviewStatusWorkflow;
