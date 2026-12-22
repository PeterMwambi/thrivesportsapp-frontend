import { z } from "zod";

export const attendanceStudentSchema = z.object({
  attendance_list_id: z
    .number({
      error: "Please select an attendance list."
    })
    .int()
    .positive("Please select an attendance list."),

  date: z
    .string()
    .min(1, "Please select an attendance date.")
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Please enter a valid attendance date."
    ),

  present_student_ids: z
    .array(
      z
        .number({
          error: "Please select valid students."
        })
        .int()
        .positive("Please select valid students.")
    )
    .default([])
    .refine(
      (studentIds) => new Set(studentIds).size === studentIds.length,
      "A student cannot be selected more than once."
    )
});

export type AttendanceStudentFormInput = z.infer<
  typeof attendanceStudentSchema
>;
