import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createHomeBannerStep,
  CreateHomeBannerInput,
} from "./steps/create-home-banner";

export const createHomeBannerWorkflow = createWorkflow(
  "create-home-banner",
  function (input: CreateHomeBannerInput) {
    const banner = createHomeBannerStep(input);
    return new WorkflowResponse({ banner });
  }
);

export default createHomeBannerWorkflow;
