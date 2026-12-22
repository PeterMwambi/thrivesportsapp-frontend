import { z } from "zod";

export const groupSchema = z.object({
  school_id: z
    .number({
      error: "Please select a school."
    })
    .int("Please select a valid school.")
    .positive("Please select a school."),

  name: z
    .string()
    .trim()
    .min(2, "The group name must contain at least 2 characters.")
    .max(150, "The group name cannot exceed 150 characters."),

  description: z.string().trim().or(z.literal("")),

  coach_ids: z
    .array(
      z
        .number()
        .int("Please select valid coaches.")
        .positive("Please select valid coaches.")
    )
    .default([])
});

export type GroupFormInput = z.infer<typeof groupSchema>;
