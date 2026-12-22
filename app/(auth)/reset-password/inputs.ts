import type { FormField } from "@/src/types/form";
import type { ResetPasswordFormInput } from "./schema";

export const resetPasswordFields: FormField<ResetPasswordFormInput>[] = [
  {
    name: "email",
    type: "hidden",
    label: "Email address"
  },
  {
    name: "token",
    type: "hidden",
    label: "Reset token"
  },
  {
    name: "new_password",
    type: "icon-password",
    label: "New password",
    placeholder: "New password",
    autoComplete: "new-password",
    required: true,
    labelPosition: "hidden"
  },
  {
    name: "new_password_confirmation",
    type: "icon-password",
    label: "Confirm new password",
    placeholder: "Confirm new password",
    autoComplete: "new-password",
    required: true,
    labelPosition: "hidden"
  }
];
