import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { createProductReviewStep } from "./steps/create-product-review";

type Input = {
  product_id: string;
  customer_id?: string | null;
  customer_name?: string | null;
  rating: number;
  title?: string | null;
  content?: string | null;
  images?: string[] | null;
  is_anonymous?: boolean;
};

export const createProductReviewWorkflow = createWorkflow(
  "create-product-review",
  function (input: Input) {
    const review = createProductReviewStep(input);
    return new WorkflowResponse({ review });
  }
);

export default createProductReviewWorkflow;
