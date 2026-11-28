import { z } from "zod";

export const resetPasswordSchema = z
  .object({
    email: z.email("The reset link is invalid."),
    token: z.string().min(1, "The reset link is invalid."),
    new_password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[0-9]/, "Password must contain a number."),
    new_password_confirmation: z
      .string()
      .min(1, "Please confirm your new password.")
  })
  .refine(
    (values) => values.new_password === values.new_password_confirmation,
    {
      message: "Passwords do not match.",
      path: ["new_password_confirmation"]
    }
  );

export type ResetPasswordFormInput = z.input<typeof resetPasswordSchema>;

export type ResetPasswordFormOutput = z.output<typeof resetPasswordSchema>;
