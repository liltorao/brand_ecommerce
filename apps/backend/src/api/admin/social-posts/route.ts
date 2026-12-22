import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { SOCIAL_POST_MODULE } from "../../../modules/social-post";
import { createSocialPostWorkflow } from "../../../workflows/create-social-post";
import { CreateSocialPostSchema } from "./validators";
import { revalidateStorefront } from "../../../lib/revalidate-storefront";

// GET /admin/social-posts — every post (shown or hidden), in display order.
// Auto-protected (all /admin/* require an authenticated admin user).
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(SOCIAL_POST_MODULE);

  const [posts, count] = await service.listAndCountSocialPosts(
    {},
    { order: { rank: "ASC", created_at: "DESC" } }
  );

  return res.json({ posts, count });
}

// POST /admin/social-posts — add a post. Body validated by middleware.
export async function POST(
  req: MedusaRequest<CreateSocialPostSchema>,
  res: MedusaResponse
) {
  const { result } = await createSocialPostWorkflow(req.scope).run({
    input: req.validatedBody,
  });

  await revalidateStorefront(["social-posts"], req.scope.resolve("logger"));

  return res.status(201).json({ post: result.post });
}
