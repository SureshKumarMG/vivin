import { z } from "zod";

export const designSchema = z.object({
  name: z.string().trim().min(2, "Enter a name"),
  categoryId: z.string().min(1, "Choose a category"),
  description: z.string().max(500, "Keep it under 500 characters"),
});
export type DesignForm = z.infer<typeof designSchema>;
