import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { STORE_CONTENT_MODULE } from "../../../modules/store-content";

// GET /store/store-content — public storefront copy (announcement lines,
// promise grid, brand-story block). Requires the publishable API key.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(STORE_CONTENT_MODULE);
  return res.json({ content: await service.retrieveStorefrontContent() });
}
