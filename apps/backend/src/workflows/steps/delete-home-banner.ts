import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { HOME_BANNER_MODULE } from "../../modules/home-banner";

export const deleteHomeBannerStep = createStep(
  "delete-home-banner",
  async (id: string, { container }) => {
    const service = container.resolve(HOME_BANNER_MODULE);
    // Soft delete (sets deleted_at) so the compensation can restore it.
    await service.deleteHomeBanners(id);
    return new StepResponse(id, id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(HOME_BANNER_MODULE);
    await service.restoreHomeBanners(id);
  }
);
