import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { NEWSLETTER_MODULE } from "../../../modules/newsletter";

// GET /admin/newsletter-subscribers — list opt-ins for the merchant (newest
// first). Auto-protected (all /admin/* require an authenticated admin user).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(NEWSLETTER_MODULE);

  const [subscribers, count] = await service.listAndCountNewsletterSubscribers(
    {},
    { order: { created_at: "DESC" } }
  );

  return res.json({ subscribers, count });
}
