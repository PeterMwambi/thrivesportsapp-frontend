import { z } from "zod";

export const studentSchema = z.object({
  school_id: z
    .number({
      error: "Please select a school."
    })
    .int("Please select a valid school.")
    .positive("Please select a school."),

  group_id: z
    .number({
      error: "Please select a group."
    })
    .int("Please select a valid group.")
    .positive("Please select a group."),

  first_name: z
    .string()
    .trim()
    .min(2, "The first name must contain at least 2 characters.")
    .max(100, "The first name cannot exceed 100 characters."),

  last_name: z
    .string()
    .trim()
    .min(2, "The last name must contain at least 2 characters.")
    .max(100, "The last name cannot exceed 100 characters."),

  gender: z.enum(["Male", "Female"]).nullable().or(z.literal("")),

  grade: z
    .string()
    .trim()
    .max(50, "The grade cannot exceed 50 characters.")
    .or(z.literal("")),

  date_of_birth: z
    .string()
    .or(z.literal(""))
    .refine(
      (value) => !value || !Number.isNaN(Date.parse(value)),
      "Please enter a valid date of birth."
    )
    .refine(
      (value) => !value || value <= new Date().toISOString().split("T")[0],
      "The date of birth cannot be in the future."
    )
});

export type StudentFormInput = z.infer<typeof studentSchema>;
