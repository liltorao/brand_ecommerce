import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { updateHomeBannerWorkflow } from "../../../../workflows/update-home-banner";
import { deleteHomeBannerWorkflow } from "../../../../workflows/delete-home-banner";
import { UpdateHomeBannerSchema } from "../validators";

// POST /admin/home-banners/:id — update a banner. Body validated by middleware.
export async function POST(
  req: MedusaRequest<UpdateHomeBannerSchema>,
  res: MedusaResponse
) {
  const { id } = req.params;

  const { result } = await updateHomeBannerWorkflow(req.scope).run({
    input: { id, ...req.validatedBody },
  });

  return res.json({ banner: result.banner });
}

// DELETE /admin/home-banners/:id — remove a banner.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;

  await deleteHomeBannerWorkflow(req.scope).run({ input: { id } });

  return res.json({ id, object: "home_banner", deleted: true });
}
