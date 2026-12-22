import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { HOME_BANNER_MODULE } from "../../modules/home-banner";

export type UpdateHomeBannerInput = {
  id: string;
  title?: string;
  eyebrow?: string | null;
  subtitle?: string | null;
  cta_label?: string | null;
  image_url?: string;
  video_url?: string | null;
  link_url?: string;
  rank?: number;
  is_active?: boolean;
  starts_at?: Date | null;
  ends_at?: Date | null;
};

export const updateHomeBannerStep = createStep(
  "update-home-banner",
  async (input: UpdateHomeBannerInput, { container }) => {
    const service = container.resolve(HOME_BANNER_MODULE);

    const existing = await service.retrieveHomeBanner(input.id).catch(() => null);
    if (!existing) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Không tìm thấy banner ${input.id}.`
      );
    }

    const { id, ...changes } = input;
    const banner = await service.updateHomeBanners({ id, ...changes });

    // Snapshot the previous values so a downstream failure rolls the edit back.
    return new StepResponse(banner, existing);
  },
  async (previous, { container }) => {
    if (!previous) {
      return;
    }
    const service = container.resolve(HOME_BANNER_MODULE);
    await service.updateHomeBanners({
      id: previous.id,
      title: previous.title,
      eyebrow: previous.eyebrow,
      subtitle: previous.subtitle,
      cta_label: previous.cta_label,
      image_url: previous.image_url,
      video_url: previous.video_url,
      link_url: previous.link_url,
      rank: previous.rank,
      is_active: previous.is_active,
      starts_at: previous.starts_at,
      ends_at: previous.ends_at,
    });
  }
);
