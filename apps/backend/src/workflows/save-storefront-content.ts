import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  saveStorefrontContentStep,
  type SaveStorefrontContentInput,
} from "./steps/save-storefront-content";

export const saveStorefrontContentWorkflow = createWorkflow(
  "save-storefront-content",
  function (input: SaveStorefrontContentInput) {
    const content = saveStorefrontContentStep(input);
    return new WorkflowResponse({ content });
  }
);

export default saveStorefrontContentWorkflow;
