import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { addWishlistItemStep } from "./steps/add-wishlist-item";

type Input = {
  customer_id: string;
  product_id: string;
};

export const addWishlistItemWorkflow = createWorkflow(
  "add-wishlist-item",
  function (input: Input) {
    const item = addWishlistItemStep(input);
    return new WorkflowResponse({ item });
  }
);

export default addWishlistItemWorkflow;
