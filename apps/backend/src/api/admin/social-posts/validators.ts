import { z } from "zod";

// post_url is the original post, so it must be a real web address; the photo
// itself is either an uploaded file URL or a storefront path (/social/…).
const SocialPostFields = z.object({
  image_url: z.string().trim().min(1, "Ảnh là bắt buộc.").max(500),
  platform: z.enum(["instagram", "tiktok", "facebook"]).optional(),
  post_url: z
    .string()
    .trim()
    .max(500)
    .regex(/^https:\/\//, "Link bài đăng phải bắt đầu bằng https://")
    .nullish(),
  author_handle: z.string().trim().max(60).nullish(),
  caption: z.string().trim().max(200).nullish(),
  product_handles: z.array(z.string().trim().min(1).max(120)).max(4).optional(),
  rank: z.coerce.number().int().optional(),
  is_active: z.boolean().optional(),
});

export const CreateSocialPostSchema = SocialPostFields.extend({
  // The operator states the post's owner agreed to the photo being shown.
  permission_confirmed: z.boolean(),
});

export type CreateSocialPostSchema = z.infer<typeof CreateSocialPostSchema>;

export const UpdateSocialPostSchema = SocialPostFields.partial();

export type UpdateSocialPostSchema = z.infer<typeof UpdateSocialPostSchema>;
