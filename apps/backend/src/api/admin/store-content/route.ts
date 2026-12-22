import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { STORE_CONTENT_MODULE } from "../../../modules/store-content";
import { saveStorefrontContentWorkflow } from "../../../workflows/save-storefront-content";
import { revalidateStorefront } from "../../../lib/revalidate-storefront";
import { SaveStorefrontContentSchema } from "./validators";

// GET /admin/store-content — the editable storefront copy (defaults until
// something is saved). Auto-protected like every /admin/* route.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(STORE_CONTENT_MODULE);
  return res.json({ content: await service.retrieveStorefrontContent() });
}

// POST /admin/store-content — replace the storefront copy. Body validated by
// middleware; the storefront is told to refresh once the save succeeds.
export async function POST(
  req: MedusaRequest<SaveStorefrontContentSchema>,
  res: MedusaResponse
) {
  const { result } = await saveStorefrontContentWorkflow(req.scope).run({
    input: req.validatedBody,
  });

  await revalidateStorefront(["store-content"], req.scope.resolve("logger"));

  return res.json({ content: result.content });
}
