import {
  createWorkflow,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { updateShippingOptionsWorkflow } from "@medusajs/medusa/core-flows";
import { planFreeShippingPricesStep } from "./steps/plan-free-shipping-prices";
import {
  saveStorefrontContentStep,
  type SaveStorefrontContentInput,
} from "./steps/save-storefront-content";

// Saves the storefront copy and, when the free-shipping threshold changed,
// moves the shipping options' "free from X" price rule in the same run — so
// what the storefront promises and what checkout charges always agree. If
// saving fails, the price change is rolled back.
export const saveStorefrontContentWorkflow = createWorkflow(
  "save-storefront-content",
  function (input: SaveStorefrontContentInput) {
    const priceUpdates = planFreeShippingPricesStep({
      threshold: input.free_shipping_threshold,
    });

    when({ priceUpdates }, (data) => data.priceUpdates.length > 0).then(
      function () {
        updateShippingOptionsWorkflow.runAsStep({ input: priceUpdates });
      }
    );

    const content = saveStorefrontContentStep(input);
    return new WorkflowResponse({ content });
  }
);

export default saveStorefrontContentWorkflow;
