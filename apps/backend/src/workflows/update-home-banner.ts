import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  updateHomeBannerStep,
  UpdateHomeBannerInput,
} from "./steps/update-home-banner";

export const updateHomeBannerWorkflow = createWorkflow(
  "update-home-banner",
  function (input: UpdateHomeBannerInput) {
    const banner = updateHomeBannerStep(input);
    return new WorkflowResponse({ banner });
  }
);

export default updateHomeBannerWorkflow;
