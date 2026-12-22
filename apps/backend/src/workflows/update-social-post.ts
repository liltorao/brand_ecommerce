import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  updateSocialPostStep,
  UpdateSocialPostInput,
} from "./steps/update-social-post";

export const updateSocialPostWorkflow = createWorkflow(
  "update-social-post",
  function (input: UpdateSocialPostInput) {
    const post = updateSocialPostStep(input);
    return new WorkflowResponse({ post });
  }
);

export default updateSocialPostWorkflow;
