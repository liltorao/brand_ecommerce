import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { SOCIAL_POST_MODULE } from "../../modules/social-post";
import { cleanHandle, SocialPlatform } from "./create-social-post";

export type UpdateSocialPostInput = {
  id: string;
  image_url?: string;
  platform?: SocialPlatform;
  post_url?: string | null;
  author_handle?: string | null;
  caption?: string | null;
  product_handles?: string[];
  rank?: number;
  is_active?: boolean;
};

export const updateSocialPostStep = createStep(
  "update-social-post",
  async (input: UpdateSocialPostInput, { container }) => {
    const service = container.resolve(SOCIAL_POST_MODULE);

    const existing = await service.retrieveSocialPost(input.id).catch(() => null);
    if (!existing) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Không tìm thấy bài đăng ${input.id}.`
      );
    }

    const { id, ...changes } = input;
    if ("author_handle" in changes) {
      changes.author_handle = cleanHandle(changes.author_handle);
    }
    if ("post_url" in changes) {
      changes.post_url = changes.post_url?.trim() || null;
    }
    if ("caption" in changes) {
      changes.caption = changes.caption?.trim() || null;
    }
    const post = await service.updateSocialPosts({ id, ...changes });

    // Snapshot the previous values so a downstream failure rolls the edit back.
    return new StepResponse(post, existing);
  },
  async (previous, { container }) => {
    if (!previous) {
      return;
    }
    const service = container.resolve(SOCIAL_POST_MODULE);
    await service.updateSocialPosts({
      id: previous.id,
      image_url: previous.image_url,
      platform: previous.platform,
      post_url: previous.post_url,
      author_handle: previous.author_handle,
      caption: previous.caption,
      product_handles: previous.product_handles,
      rank: previous.rank,
      is_active: previous.is_active,
    });
  }
);
