import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { NEWSLETTER_MODULE } from "../../modules/newsletter";

export type SubscribeNewsletterInput = {
  email: string;
  source?: string | null;
};

export const subscribeNewsletterStep = createStep(
  "subscribe-newsletter",
  async (input: SubscribeNewsletterInput, { container }) => {
    const service = container.resolve(NEWSLETTER_MODULE);
    const email = input.email.trim().toLowerCase();

    // Idempotent: re-subscribing with an existing email is a success, not an
    // error (and must not create a duplicate). Only newly-created rows are
    // compensated on rollback.
    const [existing] = await service.listNewsletterSubscribers({ email });
    if (existing) {
      return new StepResponse({ subscriber: existing, created: false }, null);
    }

    const subscriber = await service.createNewsletterSubscribers({
      email,
      source: input.source ?? null,
    });

    return new StepResponse({ subscriber, created: true }, subscriber.id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(NEWSLETTER_MODULE);
    await service.deleteNewsletterSubscribers(id);
  }
);
