import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  subscribeNewsletterStep,
  SubscribeNewsletterInput,
} from "./steps/subscribe-newsletter";

export const subscribeNewsletterWorkflow = createWorkflow(
  "subscribe-newsletter",
  function (input: SubscribeNewsletterInput) {
    const result = subscribeNewsletterStep(input);
    return new WorkflowResponse(result);
  }
);

export default subscribeNewsletterWorkflow;
