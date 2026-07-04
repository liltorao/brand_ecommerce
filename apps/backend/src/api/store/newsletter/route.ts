import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { subscribeNewsletterWorkflow } from "../../../workflows/subscribe-newsletter";
import { SubscribeNewsletterSchema } from "./validators";

// POST /store/newsletter — public newsletter opt-in from the storefront.
// Requires the publishable API key (added by the SDK); body validated by
// middleware. Idempotent, so re-subscribing returns 200 without an error.
export async function POST(
  req: MedusaRequest<SubscribeNewsletterSchema>,
  res: MedusaResponse
) {
  const { email, source } = req.validatedBody;

  const { result } = await subscribeNewsletterWorkflow(req.scope).run({
    input: { email, source: source ?? null },
  });

  return res.json({ success: true, created: result.created });
}
