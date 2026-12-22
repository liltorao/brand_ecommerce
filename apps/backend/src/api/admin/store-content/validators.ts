import { z } from "zod";

const line = (max: number) => z.string().trim().min(1).max(max);
const price = z.number().int().min(0).max(100_000_000).nullable();

// Mirrors StorefrontContent. Fixed counts follow the storefront layout: the
// promise grid has four cells, the about page three stats and four pillars.
export const SaveStorefrontContentSchema = z.object({
  free_shipping_threshold: z.number().int().min(1000).max(100_000_000),
  announcement_messages: z.array(line(80)).min(1).max(6),
  price_bands: z
    .array(
      z
        .object({ label: line(30), min: price, max: price })
        .refine((b) => b.min !== null || b.max !== null, {
          message: "Mỗi khoảng giá cần ít nhất một mốc.",
        })
        .refine((b) => b.min === null || b.max === null || b.min < b.max, {
          message: "Giá từ phải nhỏ hơn giá đến.",
        })
    )
    .min(2)
    .max(6),
  usp_items: z
    .array(z.object({ title: line(40), desc: line(80) }))
    .length(4),
  story: z.object({
    eyebrow: line(40),
    title: line(80),
    body: line(300),
    cta_label: line(40),
    link_url: line(200),
    image_url: line(500),
    video_url: z.string().trim().max(500).optional(),
  }),
  social: z.object({
    eyebrow: line(40),
    title: line(80),
    body: line(200),
    hashtag: z
      .string()
      .trim()
      .max(40)
      .regex(/^#?[\p{L}\p{N}_]*$/u, "Hashtag chỉ gồm chữ, số và dấu gạch dưới.")
      .optional(),
    profile_url: z
      .string()
      .trim()
      .max(300)
      .regex(/^(https:\/\/.+)?$/, "Link trang phải bắt đầu bằng https://")
      .optional(),
  }),
  offers: z.object({
    hero_title: line(80),
    hero_body: line(300),
    benefits: z
      .array(z.object({ title: line(60), body: line(200) }))
      .min(1)
      .max(6),
  }),
  about: z.object({
    hero_eyebrow: line(40),
    hero_title: line(80),
    hero_body: line(600),
    story_title: line(80),
    story_paragraphs: z.array(line(800)).min(1).max(5),
    stats: z.array(z.object({ value: line(20), label: line(40) })).length(3),
    pillars_title: line(80),
    pillars: z.array(z.object({ title: line(60), body: line(300) })).length(4),
    cta_title: line(80),
    cta_body: line(300),
  }),
});

export type SaveStorefrontContentSchema = z.infer<
  typeof SaveStorefrontContentSchema
>;
