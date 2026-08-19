import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Selecione uma nota.").max(5),
  comment: z.string().trim().max(500).optional().or(z.literal("")),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
