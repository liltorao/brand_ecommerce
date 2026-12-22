import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { HOME_BANNER_MODULE } from "../../../modules/home-banner";
import { createHomeBannerWorkflow } from "../../../workflows/create-home-banner";
import { CreateHomeBannerSchema } from "./validators";
import { revalidateStorefront } from "../../../lib/revalidate-storefront";

// GET /admin/home-banners — full list (all statuses), ordered for the admin
// table. Auto-protected (all /admin/* require an authenticated admin user).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(HOME_BANNER_MODULE);

  const [banners, count] = await service.listAndCountHomeBanners(
    {},
    { order: { rank: "ASC", created_at: "DESC" } }
  );

  return res.json({ banners, count });
}

// POST /admin/home-banners — create a banner. Body validated by middleware.
export async function POST(
  req: MedusaRequest<CreateHomeBannerSchema>,
  res: MedusaResponse
) {
  const { result } = await createHomeBannerWorkflow(req.scope).run({
    input: req.validatedBody,
  });

  await revalidateStorefront(["home-banners"], req.scope.resolve("logger"));

  return res.status(201).json({ banner: result.banner });
}
