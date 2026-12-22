import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { SOCIAL_POST_MODULE } from "../../modules/social-post";

export type SocialPlatform = "instagram" | "tiktok" | "facebook";

export type CreateSocialPostInput = {
  image_url: string;
  platform?: SocialPlatform;
  post_url?: string | null;
  author_handle?: string | null;
  caption?: string | null;
  product_handles?: string[];
  permission_confirmed: boolean;
  rank?: number;
  is_active?: boolean;
};

// "@Linh.Tran " and "linh.tran" are the same account: stored without the @.
export const cleanHandle = (handle?: string | null): string | null =>
  handle?.trim().replace(/^@+/, "") || null;

export const createSocialPostStep = createStep(
  "create-social-post",
  async (input: CreateSocialPostInput, { container }) => {
    // A customer's photo goes on the storefront only with their agreement.
    if (!input.permission_confirmed) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Cần xác nhận chủ bài đăng đã đồng ý cho dùng ảnh."
      );
    }

    const service = container.resolve(SOCIAL_POST_MODULE);

    const post = await service.createSocialPosts({
      image_url: input.image_url,
      platform: input.platform ?? "instagram",
      post_url: input.post_url?.trim() || null,
      author_handle: cleanHandle(input.author_handle),
      caption: input.caption?.trim() || null,
      product_handles: input.product_handles ?? [],
      permission_confirmed: true,
      rank: input.rank ?? 0,
      is_active: input.is_active ?? true,
    });

    return new StepResponse(post, post.id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(SOCIAL_POST_MODULE);
    await service.deleteSocialPosts(id);
  }
);
