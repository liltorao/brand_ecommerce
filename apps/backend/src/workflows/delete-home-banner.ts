import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { deleteHomeBannerStep } from "./steps/delete-home-banner";

export const deleteHomeBannerWorkflow = createWorkflow(
  "delete-home-banner",
  function (input: { id: string }) {
    const id = deleteHomeBannerStep(input.id);
    return new WorkflowResponse({ id });
  }
);

export default deleteHomeBannerWorkflow;
