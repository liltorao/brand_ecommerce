import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { updateSocialPostWorkflow } from "../../../../workflows/update-social-post";
import { deleteSocialPostWorkflow } from "../../../../workflows/delete-social-post";
import { UpdateSocialPostSchema } from "../validators";
import { revalidateStorefront } from "../../../../lib/revalidate-storefront";

// POST /admin/social-posts/:id — edit a post. Body validated by middleware.
export async function POST(
  req: MedusaRequest<UpdateSocialPostSchema>,
  res: MedusaResponse
) {
  const { id } = req.params;

  const { result } = await updateSocialPostWorkflow(req.scope).run({
    input: { id, ...req.validatedBody },
  });

  await revalidateStorefront(["social-posts"], req.scope.resolve("logger"));

  return res.json({ post: result.post });
}

// DELETE /admin/social-posts/:id — remove a post.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;

  await deleteSocialPostWorkflow(req.scope).run({ input: { id } });

  await revalidateStorefront(["social-posts"], req.scope.resolve("logger"));

  return res.json({ id, object: "social_post", deleted: true });
}
