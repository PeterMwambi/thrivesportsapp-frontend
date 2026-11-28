import { z } from "zod";

export const coachSchema = z.object({
  firstname: z
    .string()
    .trim()
    .min(2, "The first name must contain at least 2 characters.")
    .max(100, "The first name cannot exceed 100 characters."),

  lastname: z
    .string()
    .trim()
    .min(2, "The last name must contain at least 2 characters.")
    .max(100, "The last name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .min(1, "The email address is required.")
    .email("Please enter a valid email address.")
    .max(255, "The email address cannot exceed 255 characters."),

  phone_number: z
    .string()
    .trim()
    .max(30, "The phone number cannot exceed 30 characters.")
    .or(z.literal("")),

  gender: z
    .string()
    .trim()
    .max(20, "The gender cannot exceed 20 characters.")
    .or(z.literal(""))
});

export type CoachFormInput = z.infer<typeof coachSchema>;
