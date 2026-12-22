import { z } from "zod";

export const attendanceListSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "The attendance list name must contain at least 2 characters.")
    .max(255, "The attendance list name cannot exceed 255 characters."),

  school_id: z
    .number({
      error: "Please select a school."
    })
    .int()
    .positive("Please select a school."),

  group_id: z
    .number({
      error: "Please select a group."
    })
    .int()
    .positive("Please select a group."),

  term_id: z
    .number({
      error: "Please select a term."
    })
    .int()
    .positive("Please select a term."),

  description: z
    .string()
    .trim()
    .max(5000, "The description cannot exceed 5000 characters.")
    .or(z.literal(""))
});

export type AttendanceListFormInput = z.infer<typeof attendanceListSchema>;
