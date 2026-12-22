import { z } from "zod";

export const schoolSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "The school name must contain at least 2 characters.")
    .max(255, "The school name cannot exceed 255 characters."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(255, "The email address cannot exceed 255 characters.")
    .or(z.literal("")),

  phone: z
    .string()
    .trim()
    .max(30, "The phone number cannot exceed 30 characters.")
    .or(z.literal(""))
});

export type SchoolFormInput = z.infer<typeof schoolSchema>;
