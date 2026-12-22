import { z } from "zod";

// Shared banner fields. link_url is a free-form storefront path/URL (e.g.
// /collections/sale-20, /categories/men, /store) so a banner can point
// anywhere without a structured picker.
export const CreateHomeBannerSchema = z.object({
  title: z.string().min(1, "Tên banner là bắt buộc."),
  eyebrow: z.string().nullish(),
  subtitle: z.string().nullish(),
  cta_label: z.string().nullish(),
  image_url: z.string().min(1, "Ảnh banner là bắt buộc."),
  video_url: z.string().max(500).nullish(),
  link_url: z.string().min(1, "Link đích là bắt buộc."),
  rank: z.coerce.number().int().optional(),
  is_active: z.boolean().optional(),
  starts_at: z.coerce.date().nullish(),
  ends_at: z.coerce.date().nullish(),
});

export type CreateHomeBannerSchema = z.infer<typeof CreateHomeBannerSchema>;

export const UpdateHomeBannerSchema = CreateHomeBannerSchema.partial();

export type UpdateHomeBannerSchema = z.infer<typeof UpdateHomeBannerSchema>;
