import { z } from "zod";

export const recycleBinSchema = z.object({
  search: z.string().trim().max(255).optional(),
  type: z.string().optional()
});

export type RecycleBinFilters = z.infer<typeof recycleBinSchema>;
