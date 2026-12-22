import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { deleteSocialPostStep } from "./steps/delete-social-post";

export const deleteSocialPostWorkflow = createWorkflow(
  "delete-social-post",
  function (input: { id: string }) {
    const id = deleteSocialPostStep(input.id);
    return new WorkflowResponse({ id });
  }
);

export default deleteSocialPostWorkflow;
