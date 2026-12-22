import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  addWishlistItemStep,
  type AddWishlistItemInput,
} from "./steps/add-wishlist-item";

export const addWishlistItemWorkflow = createWorkflow(
  "add-wishlist-item",
  function (input: AddWishlistItemInput) {
    const item = addWishlistItemStep(input);
    return new WorkflowResponse({ item });
  }
);

export default addWishlistItemWorkflow;
