import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  removeWishlistItemStep,
  type RemoveWishlistItemInput,
} from "./steps/remove-wishlist-item";

export const removeWishlistItemWorkflow = createWorkflow(
  "remove-wishlist-item",
  function (input: RemoveWishlistItemInput) {
    const result = removeWishlistItemStep(input);
    return new WorkflowResponse(result);
  }
);

export default removeWishlistItemWorkflow;
