import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { SOCIAL_POST_MODULE } from "../../modules/social-post";

export const deleteSocialPostStep = createStep(
  "delete-social-post",
  async (id: string, { container }) => {
    const service = container.resolve(SOCIAL_POST_MODULE);
    // Soft delete (sets deleted_at) so the compensation can restore it.
    await service.deleteSocialPosts(id);
    return new StepResponse(id, id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(SOCIAL_POST_MODULE);
    await service.restoreSocialPosts(id);
  }
);
