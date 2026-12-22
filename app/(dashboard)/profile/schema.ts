import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* PROFILE                                                                    */
/* -------------------------------------------------------------------------- */

const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;

const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const profileBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(255, "Your name must not exceed 255 characters."),

  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address.")
    .max(255, "Your email must not exceed 255 characters."),

  firstname: z.string().optional(),
  lastname: z.string().optional(),
  phone_number: z.string().optional(),
  gender: z.string().optional(),

  image: z
    .instanceof(File)
    .optional()
    .nullable()
    .refine(
      (file) => !file || PROFILE_IMAGE_TYPES.includes(file.type),
      "Please upload a JPG, PNG or WEBP image."
    )
    .refine(
      (file) => !file || file.size <= MAX_PROFILE_IMAGE_SIZE,
      "The profile image must not exceed 5 MB."
    ),

  remove_image: z.boolean().default(false)
});

export const createProfileSchema = (isCoach: boolean) =>
  profileBaseSchema.superRefine((values, context) => {
    if (!isCoach) return;

    if (!values.firstname?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["firstname"],
        message: "Please enter your first name."
      });
    }

    if (!values.lastname?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["lastname"],
        message: "Please enter your last name."
      });
    }

    if (values.image && values.remove_image) {
      context.addIssue({
        code: "custom",
        path: ["image"],
        message: "Choose either a new image or remove your current image."
      });
    }
  });

export type ProfileFormInput = z.input<ReturnType<typeof createProfileSchema>>;

export type ProfileFormOutput = z.output<
  ReturnType<typeof createProfileSchema>
>;

/* -------------------------------------------------------------------------- */
/* CHANGE PASSWORD                                                            */
/* -------------------------------------------------------------------------- */

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Please enter your current password."),

    new_password: z
      .string()
      .min(8, "The new password must contain at least 8 characters.")
      .regex(/[a-z]/, "The password must contain a lowercase letter.")
      .regex(/[A-Z]/, "The password must contain an uppercase letter.")
      .regex(/[0-9]/, "The password must contain at least one number."),

    new_password_confirmation: z
      .string()
      .min(1, "Please confirm your new password.")
  })
  .refine(
    (values) => values.new_password === values.new_password_confirmation,
    {
      path: ["new_password_confirmation"],
      message: "The new password confirmation does not match."
    }
  )
  .refine((values) => values.current_password !== values.new_password, {
    path: ["new_password"],
    message: "Your new password must be different from your current password."
  });

export type ChangePasswordFormInput = z.infer<typeof changePasswordSchema>;
