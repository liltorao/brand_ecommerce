import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { SOCIAL_POST_MODULE } from "../../../modules/social-post";

// The home page shows a strip, not an archive.
const MAX_POSTS = 24;

// GET /store/social-posts — public list of the customer outfit posts shown on
// the storefront, in display order. Only posts that are switched on and whose
// owner agreed are returned, and only the shopper-facing fields.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(SOCIAL_POST_MODULE);

  const posts = await service.listSocialPosts(
    { is_active: true, permission_confirmed: true },
    { order: { rank: "ASC", created_at: "DESC" }, take: MAX_POSTS }
  );

  return res.json({
    posts: posts.map((p) => ({
      id: p.id,
      image_url: p.image_url,
      platform: p.platform,
      post_url: p.post_url,
      author_handle: p.author_handle,
      caption: p.caption,
      product_handles: p.product_handles ?? [],
    })),
  });
}
