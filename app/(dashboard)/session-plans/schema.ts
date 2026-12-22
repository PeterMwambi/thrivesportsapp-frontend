import { z } from "zod";

const activitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "The activity name must contain at least 2 characters.")
    .max(255, "The activity name cannot exceed 255 characters."),

  duration: z
    .string()
    .trim()
    .min(1, "Please enter the activity duration.")
    .max(100, "The activity duration cannot exceed 100 characters."),

  tasks: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Activity tasks cannot be empty.")
        .max(500, "An activity task cannot exceed 500 characters.")
    )
    .min(1, "Each activity must have at least one task.")
});

export const sessionPlanSchema = z.object({
  coach_id: z
    .number({
      error: "Please select a coach."
    })
    .int("Please select a valid coach.")
    .positive("Please select a coach."),

  school_id: z.number().int().positive(),

  group_id: z.number().int().positive("Please select a group."),

  topic: z
    .string()
    .trim()
    .min(2, "The session topic must contain at least 2 characters.")
    .max(255, "The session topic cannot exceed 255 characters."),

  objective: z
    .string()
    .trim()
    .max(5000, "The session objective cannot exceed 5000 characters.")
    .or(z.literal("")),

  category: z
    .string()
    .trim()
    .min(1, "Please select a session category.")
    .max(100, "The session category cannot exceed 100 characters."),

  session_date: z.string().or(z.literal("")),

  start_time: z.string().or(z.literal("")),

  end_time: z.string().or(z.literal("")),

  duration_minutes: z
    .number()
    .int("Duration must be a whole number.")
    .positive("Duration must be greater than zero.")
    .max(65535, "Duration is too long.")
    .nullable(),

  location: z
    .string()
    .trim()
    .max(255, "The location cannot exceed 255 characters.")
    .or(z.literal("")),

  equipment: z
    .record(
      z.string(),
      z
        .number()
        .int("Equipment quantities must be whole numbers.")
        .min(0, "Equipment quantities cannot be negative.")
    )
    .default({}),

  activities: z.array(activitySchema).default([])
});

export type SessionPlanFormInput = z.infer<typeof sessionPlanSchema>;
