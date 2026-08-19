import { z } from "zod";

export const reportSchema = z.object({
  reason: z.string().trim().min(10, "Descreva o motivo com mais detalhes."),
});
