import { z } from "zod";

export const SetReviewStatusSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
});

export type SetReviewStatusSchema = z.infer<typeof SetReviewStatusSchema>;
