import { z } from "zod";

export const CreateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).nullish(),
  content: z.string().max(2000).nullish(),
  images: z.array(z.string()).max(5).nullish(),
  is_anonymous: z.boolean().optional(),
  customer_name: z.string().max(120).nullish(),
});

export type CreateReviewSchema = z.infer<typeof CreateReviewSchema>;
