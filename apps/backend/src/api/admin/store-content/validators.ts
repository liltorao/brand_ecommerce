import { z } from "zod";

const line = (max: number) => z.string().trim().min(1).max(max);

// Mirrors StorefrontContent. The counts are fixed by the storefront layout:
// the promise grid has exactly four cells, the announcement strip rotates a
// handful of short lines.
export const SaveStorefrontContentSchema = z.object({
  announcement_messages: z.array(line(80)).min(1).max(6),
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
  }),
});

export type SaveStorefrontContentSchema = z.infer<
  typeof SaveStorefrontContentSchema
>;
