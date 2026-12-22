import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createSocialPostStep,
  CreateSocialPostInput,
} from "./steps/create-social-post";

export const createSocialPostWorkflow = createWorkflow(
  "create-social-post",
  function (input: CreateSocialPostInput) {
    const post = createSocialPostStep(input);
    return new WorkflowResponse({ post });
  }
);

export default createSocialPostWorkflow;
