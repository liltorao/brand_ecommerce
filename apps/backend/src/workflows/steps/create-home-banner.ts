import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { HOME_BANNER_MODULE } from "../../modules/home-banner";

export type CreateHomeBannerInput = {
  title: string;
  eyebrow?: string | null;
  subtitle?: string | null;
  cta_label?: string | null;
  image_url: string;
  video_url?: string | null;
  link_url: string;
  rank?: number;
  is_active?: boolean;
  starts_at?: Date | null;
  ends_at?: Date | null;
};

export const createHomeBannerStep = createStep(
  "create-home-banner",
  async (input: CreateHomeBannerInput, { container }) => {
    const service = container.resolve(HOME_BANNER_MODULE);

    const banner = await service.createHomeBanners({
      title: input.title,
      eyebrow: input.eyebrow ?? null,
      subtitle: input.subtitle ?? null,
      cta_label: input.cta_label ?? null,
      image_url: input.image_url,
      video_url: input.video_url ?? null,
      link_url: input.link_url,
      rank: input.rank ?? 0,
      is_active: input.is_active ?? true,
      starts_at: input.starts_at ?? null,
      ends_at: input.ends_at ?? null,
    });

    return new StepResponse(banner, banner.id);
  },
  async (id, { container }) => {
    if (!id) {
      return;
    }
    const service = container.resolve(HOME_BANNER_MODULE);
    await service.deleteHomeBanners(id);
  }
);
