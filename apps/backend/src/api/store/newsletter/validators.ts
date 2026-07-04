import { z } from "zod";

export const SubscribeNewsletterSchema = z.object({
  email: z.string().email("Email không hợp lệ."),
  source: z.string().optional(),
});

export type SubscribeNewsletterSchema = z.infer<
  typeof SubscribeNewsletterSchema
>;
