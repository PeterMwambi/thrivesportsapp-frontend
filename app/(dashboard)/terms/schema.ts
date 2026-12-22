import { z } from "zod";

export const termSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "The term name must contain at least 2 characters.")
      .max(100, "The term name cannot exceed 100 characters."),

    year: z
      .number({
        error: "Please enter the academic year."
      })
      .int("Please enter a valid year.")
      .min(2000, "The year cannot be earlier than 2000.")
      .max(9999, "Please enter a valid year."),

    start_date: z
      .string()
      .min(1, "Please select a start date.")
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "Please enter a valid start date."
      ),

    end_date: z
      .string()
      .min(1, "Please select an end date.")
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "Please enter a valid end date."
      ),

    description: z
      .string()
      .trim()
      .max(5000, "The description cannot exceed 5000 characters.")
      .or(z.literal("")),

    status: z.enum(["upcoming", "active", "completed"])
  })
  .superRefine((data, ctx) => {
    const startDate = Date.parse(data.start_date);
    const endDate = Date.parse(data.end_date);

    if (
      !Number.isNaN(startDate) &&
      !Number.isNaN(endDate) &&
      endDate <= startDate
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "The end date must be after the start date."
      });
    }
  });

export type TermFormInput = z.infer<typeof termSchema>;
